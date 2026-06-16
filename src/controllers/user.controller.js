import { asyncHandler } from "../utils/asyncHandler.js";
import {ApiError} from "../utils/apiError.js";
import {User} from "../models/user.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";


const generateAccessAndRefreshToken = async (userId)=>{
    try {
        const user = await User.findById(userId)
        const accessToken = user.generateAccessToken()
        const refreshToken = user.generateRefreshToken()

        user.refreshToken = refreshToken
        user.save({validateBeforeSave : false})     // validateBeforeSave ko false isliye kia nhi to ham
                                                    // jbb refresh token save krayenge tbb wo baaki fields
                                                    // bhi validate krega like where is password username 
                                                    // aur error dedega isliye

        return {accessToken, refreshToken}


    } catch (error) {
        throw new ApiError(500, "Something went wrong while generating refresh and access token")
    }
}



const registerUser = asyncHandler( async (req, res)=>{
    // res.status(200).json({
    //     message: "Ok"
    // })


    // Steps to register user: 
    // Step 1 : get user detail from frontend
    // Step 2 : validation - (must not empty)
    // Step 3 : check if user already exists (using username , email)
    // Step 4 : check for images , check for avatar
    // Step 5 : upload them to cloudinary , avatar
    // Step 6 : create user object , create db entry
    // Step 7 : remove password and refresh token field from response
    // Step 8 : check for user creation 
    // Step 9 : return res

    const {fullName, email, username, password} = req.body
    console.log("FullName ",fullName)
    console.log("Email ",email)


    // checking .. is any field empyty??
    if(
        [fullName,email,username,password].some((field)=>field?.trim() === "")    // used some method of array
                                                                            // map bhi use krr skte the but
                                                                            // ye easy hai
    ){
        throw new ApiError(400 , "All fields are required")
    }


    // check whether the is registered or not
    const existedUser = await User.findOne({
        $or : [{username},{email}]      // here $or operator used , joki arrays k saare element ko check
                                        // krta hai (mtlb username ya email koi present to nhi hai)
    })

    if(existedUser){
        throw new ApiError(409 , "User with same email or username already exists"); 
    }

    // ab ham images(files) handle krenge
    // jaise express body ka access deta hai (req.body()) same multer files ka access deta hai (req.files())

    const avatarLocalPath = req.files?.avatar[0]?.path;          // req.files ko console log krke dekho
    // const coverImageLocalPath = req.files?.coverImage[0]?.path;

    let coverImageLocalPath;
    if(req.files && Array.isArray(req.files.coverImage) && req.files.coverImage.length > 0){
        coverImageLocalPath = req.files.coverImage[0].path
    }


    if(!avatarLocalPath){
        throw new ApiError(400 , "Avatar file is required")
    }


    // Upload avatar and coverImage on cloudinary

    const avatar = await uploadOnCloudinary(avatarLocalPath)
    const coverImage = await uploadOnCloudinary(coverImageLocalPath)

    if(!avatar){
        throw new ApiError(400 , "Avatar file is required")
    }

    // create an object and send it to database
    const user = await User.create({
        fullName,
        avatar: avatar.url,
        coverImage: coverImage?.url || "",
        email,
        password,
        username: username.toLowerCase()
    })

    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"       // yahi syntax hai select ka (ham unn saari cheezo ko likhte hai 
                                        //  jo nhi chahiye cretaedUser me uske aage "-"" lgake )
    )

    if(!createdUser){
        throw new ApiError(500, "Something went wrong while registering the user")
    }


    return res.status(201).json(
        new ApiResponse(200, createdUser, "User Registered Successfully")
    )


})


const loginUser = asyncHandler( async (req, res)=>{
    // steps
    // 1 - req body -> data
    // 2 - login using username or gmail
    // 3 - then find the user in db
    // 4 - if found then match password
    // 5 - if password correct generate access and refresh token
    // 6 - send them with secure cookies

    const {username, email, password} = req.body

    if(!username && !email) {
        throw new ApiError(400, "Username or Email is required")
    }

    const user = await User.findOne({
        $or : [{username}, {email}]     // mongodb ka or operator use kia hai array k andar object paas
                                        // kiye hai , isme ye query dono ko dhundhegi username ya email
                                        // jo pehle mil jaayega return krdegi
    })

    if(!user){
        throw new ApiError(404, "User does not exists")
    }

    const isPasswordValid =  await user.isPasswordCorrect(password)

    if(!isPasswordValid){
        throw new ApiError(401, "Invalid User Credentials")
    }

    const {accessToken, refreshToken} = await generateAccessAndRefreshToken(user._id)

    const loggedInUser = await User.findById(user._id).select("-password -refreshToken")

    const options = {
        httpOnly : true,
        secure : true
    }

    return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
        new ApiResponse(
            200,
            {
                user : loggedInUser, accessToken, refreshToken
            },
            "User logged in Successfully!"
        )
    )

})


const logOutUser = asyncHandler( async (req, res)=>{

    await User.findByIdAndUpdate(
        req.user._id,
        {
            $set: {
                refreshToken : undefined
            }
        },
        {
            new : true
        }
    )

    const options = {
        httpOnly : true,
        secure : true
    }
    return res
    .status(200)
    .clearCookie("accessTokens", options)
    .clearCookie("refreshTokens", options)
    .json(new ApiResponse(200, {}, "User Logged Out"))

})

export {
    registerUser,
    loginUser,
    logOutUser
}