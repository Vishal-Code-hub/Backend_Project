
// 1. promise way
 const asyncHandler =(requestHandler)=>{
    return (req,res,next)=>{
        Promise.resolve(requestHandler(req,res,next)).
        catch((err)=>next(err))
    }
 }






export default asyncHandler;


// 2. try catch wrap ways 

// const asyncHandler=(fn)=>async (req,res,next)=>{
//     try{
//         await fn(req,res,next)
//     }
//     catch (error){
//         res.status(error.code|| 5000).json({
//             success:false,
//             message:err.message
//         })
//     }
// }