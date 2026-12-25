// // import asyncHandler from "../utils/asyncHandler.js";
// import asyncHandler from "../utils/asyncHandler.js";
// import ApiError from "../utils/ApiError.js"
// import {User} from "../models/user.model.js" 
// import { uploadOnCloudinary } from "../utils/cloudinary.js";
// import ApiResponse from "../utils/ApiResponse.js";




// const registerUser = asyncHandler(async (req,res)=>{

//       // get user details from frontend
//     // validation - not empty
//     // check if user already exists: username, email
//     // check for images, check for avatar
//     // upload them to cloudinary, avatar
//     // create user object - create entry in db
//     // remove password and refresh token field from response
//     // check for user creation
//     // return res

    
    
//       const {fullName,email,username,password} = req.body
//             console.log("email:",email);
//             if(
//                 [fullName, email, username,password].some((field)=>
//                     field?.trim()==="")){
//                 throw new ApiError(400,"All fields are required")

//             }
//         const existedUser= await User.findOne({
//           $or:[{username}, {email}]
//          })
//             if(existedUser){
//                 throw new ApiError(409,"User with email or username Already exist ")
//             }

//             const avatarLocalPath=req.files?.avatar?.[0]?.path;
//             const coverImageLocalPath=req.files?.coverImage[0]?.path;
            
//             if(!avatarLocalPath){
//                 throw new ApiError(400,"Avatar file is required")
//             }


//              const avatar=await uploadOnCloudinary(avatarLocalPath)
//            const coverImage=  await uploadOnCloudinary(coverImageLocalPath);

//            if(!avatar){
//              throw new ApiError(400,"Avatar file is required")
//            }
         
//             User.create({
//                 fullName,
//                 avatar:avatar.url,
//                 coverImage:coverImage.url || "",
//                 email,
//                 password,
//                 username :username.tolowerCase()
//             })

//             const createdUser = await User.findById(user._id).select(
//                 "-password -refreshToken"
//             )
//              if(!createdUser){
//                 throw new  ApiError(500,"something went wrong while registering the user")
//              }

//              return res.status(201).json(
//                 new ApiResponse(200,createdUser,"User register successfully")
//              )

//     })


// export default registerUser;


import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import { User } from "../models/user.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import ApiResponse from "../utils/ApiResponse.js";



const generateAccessAndRefreshTokens=async(userId)=>{
    try{
            const user = await User.findById(UserId)
            const accessToken = user.generateAccessToken()
            const refreshToken = user.generateRefreshToken()
            user.refreshToken=refreshToken;
             await user.save({validateBeforeSave:false})

             return {accessToken,refreshToken}
    }
    catch(error){
            throw new ApiError(500, 
                "something went wrong while generating refresh and access token");
    }
}

const registerUser = asyncHandler(async (req, res) => {

    // 1. Get user details
    const { fullName, email, username, password } = req.body;

    // console.log("email:", email);

    // 2. Validate required fields
    if ([fullName, email, username, password].some(
        (field) => !field || field.trim() === ""
    )) {
        throw new ApiError(400, "All fields are required");
    }

    // 3. Check if user already exists
    const existedUser = await User.findOne({
        $or: [{ username }, { email }]
    });

    if (existedUser) {
        throw new ApiError(409, "User with email or username already exists");
    }
    // console.log(req.files);

    // 4. Get uploaded image paths
    const avatarLocalPath = req.files?.avatar?.[0]?.path;
    // const coverImageLocalPath = req.files?.coverImage?.[0]?.path;

    let coverImageLocalPath;
    if(req.files && Array.isArray(req.files.coverImage)&& req.files.coverImage.length>0){
        coverImageLocalPath =req.files.coverImage[0].path
    }

    // console.log("Avatar path:", avatarLocalPath);
    // console.log("Cover image path:", coverImageLocalPath);

    // 5. Check avatar
    if (!avatarLocalPath) {
        throw new ApiError(400, "Avatar file is required");
    }

    // 6. Upload avatar to Cloudinary
    const avatar = await uploadOnCloudinary(avatarLocalPath);

    if (!avatar) {
        throw new ApiError(400, "Avatar upload failed");
    }

    // 7. Upload cover image only if provided
    let coverImage = null;

    if (coverImageLocalPath) {
        coverImage = await uploadOnCloudinary(coverImageLocalPath);
    }

    // 8. Create user in MongoDB
    const user = await User.create({
        fullName,
        avatar: avatar.url,
        coverImage: coverImage?.url || "",
        email,
        password,
        username: username.toLowerCase()
    });

    // 9. Get created user without password and refreshToken
    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
    );

    if (!createdUser) {
        throw new ApiError(500, "Something went wrong while registering the user");
    }

    // 10. Send response
    return res.status(201).json(
        new ApiResponse(201, createdUser, "User registered successfully")
    );
});

const loginUser = asyncHandler(async ( requestAnimationFrame,res)=>{

      // req body -> data
    // username or email
    //find the user
    //password check
    //access and referesh token
    //send cookie
        const {email,username,password}= req.body
         
        if(!usename || !email){
            throw new ApiError(400, "username or email is required")

        }

       const user = await User.findOne({
            $or: [{username}, {email}]
        })

        if(!user){
            throw new ApiError(404, "User doesn't Exist")
        }

         const isPasswordValid = await user.isPasswordCorrect(password)

         if(!isPasswordValid){
            throw new ApiError(401, "Invalid user credentials")
         }

         const {accessToken,refreshToken}=await generateAccessAndRefreshTokens(user._id);

           const loggedInUser = await User.findById(user._Id).
           select("-password -refreshToken")
           
           const options = {
            httpOnly:true,
            secure:true
           }

           return res.status(200).
           cookie("accessToken", accessToken, options)
           .cookie("refreshToken", refreshToken,options)
           .json(
            new ApiResponse(
                200,
                {
                    user: loggedInUser,accessToken,
                    refreshToken
                },
                  "User logged succesfully"   
            )
           )
    })

     const logoutUser =asyncHandler(async(requestAnimationFrame,res)=>{
       await  User.findByIdAndUpdate(
        req.user._id,{
            $set:{
                refreshToken:undefined
            }
        },
        {
            new: true
        }
       )
        const options = {
            httpOnly:true,
            secure:true
           }

           return res.status(200)
            .clearCookie("accessToken,options")
            .clearCookie("refreshToken",options)
            .json(new ApiResponse(200,{}, "user logged out"))
           
     })


export {registerUser,loginUser,logoutUser};
