
const asyncHandler = (requestHandler) => {
    return (req, res, next) => {
        Promise.resolve(requestHandler(req, res, next))
        .catch((err)=> next(err)) 
    }
}

export {
    asyncHandler,
}


// ye asyncHandler isliye bnaya hai jisse kisi function ko async handle krna ho to baar baar pura code 
// naa likhna pde , bss function pass krdo iss function me (industry practice)

// const asyncHandler = () => {}
// const asyncHandler = () => { ()=> {} }
// const asyncHandler = () => ()=> {} 


// async handler using try catch

// const asyncHandler = (fn) => async (req, res, next) =>{
//     try {
        
//     } catch (error) {
//         res.status(error.code || 500).json({
//             success : false,
//             message : error.message
//         })
//     }
// }