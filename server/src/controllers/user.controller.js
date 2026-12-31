import {asyncHandler} from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import { User } from "../models/user.model.js";
import { uploadOnCloudinary } from "../utils/Cloudinary.js";
import jwt from "jsonwebtoken"

const generateAccessTokenAndRefreshToken = async (userId) => {
  try {
    const user = await User.findById(userId);
    const refreshToken = user.generateRefreshToken();
    const accessToken = user.generateAccessToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { refreshToken, accessToken };
  } catch (error) {
    throw new ApiError(500, "something went wrong while generating tokens");
  }
};

const signUp = asyncHandler(async (req, res) => {
  const { fullName, password, bio, email } = req.body;
  
  if (
    [fullName, email, password,bio].some((field) => 
      field?.trim() == ""
    )
  ) {
    throw new ApiError(400, "all fields are required");
  }

  const existedUser =  await User.findOne({
    $or: [{ fullName }, { email }],
  });

  if (existedUser) {
    throw new ApiError(409, "user with this email or password already exist");
  }

   const user = await User.create({
    fullName,
    email,
    bio,
    password,
  });

  const createdUser = await User.findById(user._id).select(
    "-password -refreshToken",
  );

  if (!createdUser) {
    throw new ApiError(500, "something went wrong");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, createdUser, "user registered successfully"));
});

const Login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email) {
    throw new ApiError(400, " user with this email is missing");
  }

  const user = await User.findOne({
      email 
  });

  if (!user) {
    throw new ApiError(404, "user with this name or email not found");
  }

  const isPasswordValid = await user.isPasswordCorrect(password);

  if (!isPasswordValid) {
    throw new ApiError(401, "invalid credentials");
  }

  const { refreshToken, accessToken } =
    await generateAccessTokenAndRefreshToken(user._id);

  const loggedInUser = await User.findById(user._id).select(
    "-password -refreshToken",
  );

const options = {
  httpOnly: true,   //cookies cannot be accessed from the frontend like document.cookie
  secure: true,     //allows to send cookies over HTTPS only
  sameSite: "none",   // important
};
  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
      new ApiResponse(
        200,
        {
          loggedInUser,
          refreshToken,
          accessToken,
        },
        "user logged in successfully",
      ),
    );
});

const logoutUser = asyncHandler(async(req,res)=>{
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $unset:{
                refreshToken:1
            }
        },
        {
            new:true
        }

    )

  const options = {
  httpOnly: true,
  secure: true, 
  
};

     return res 
    .status(200)
    .clearCookie("accessToken",options)
    .clearCookie("refreshToken",options)
    .json(new ApiResponse(200,{},"user logged out"))
})

const getCurrentUser = asyncHandler(async(req, res) => {
    return res
    .status(200)
    .json(new ApiResponse(
        200,
        req.user,
        "User fetched successfully"
    ))
})


const changePassword = asyncHandler(async(req,res)=>{
      const {oldpassword,newpassword} = req.body
      if(oldpassword || newpassword){
        throw new ApiError(400,"old or new password is missing")
      }
      const user = await  User.findById(req.user._id)

      if(!user){
      throw new ApiError(400,"user not found")
     }
      const isPasswordCorrect = user.isPasswordCorrect(oldpassword)

      if(!isPasswordCorrect){
        throw new ApiError(400,"invalid old password")
      }

      user.password = newpassword
      await user.save({validateBeforeSave:false})

      return res.status(200).json(new ApiResponse(200,"","password updated successfully"))

})

const updateProfile = asyncHandler(async(req,res)=>{
   const {name,bio} = req.body
   
   const avatarLocalPath = req.file?.path
   const updatedFields ={}

   if(avatarLocalPath){
    const avatar = await uploadOnCloudinary(avatarLocalPath)
    if(!avatar?.url){
      throw new ApiError(400,"avatar missing")
    }
    updatedFields.avatar = avatar.url;
   }
   
   if(name){
    updatedFields.fullName=name
   }

   if(bio){
    updatedFields.bio=bio
   }

   if(Object.keys(updatedFields).length === 0){
    throw new ApiError(400,"nothing to update")
   }



   const updatedProfile = await User.findByIdAndUpdate(req.user._id,
    {$set:updatedFields},
    {new:true}    
   )

   if(!updatedProfile){
    throw new ApiError(400,"User not updated")
   }

   return res.status(200).json(new ApiResponse(200,updatedProfile,"user updated successfully"))
})

const refreshAccessToken = asyncHandler(async(req,res)=>{
   const incomingRefreshToken = req.cookies?.refreshToken

   if(!incomingRefreshToken){
    throw new ApiError(401,"refereshToken is missing")
   }

      let decodedToken;
    try {
          decodedToken = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET);
         } catch (err) {
           throw new ApiError(401, "invalid or expired refresh token");
           }
   const user = await User.findById(decodedToken._id)

   if(!user){
    throw new ApiError(401,"user with the decodedToken missing")
   }

    if(incomingRefreshToken !== user?.refreshToken){
    throw new ApiError(401, "refresh token is expired or already used")
   }

   const {refreshToken,accessToken} = await generateAccessTokenAndRefreshToken(user._id)

    const options = {
     httpOnly: true,
     secure: true, 
     sameSite:"none"
      }
    
    return res
    .status(200)
    .cookie("accessToken",accessToken,options)
    .cookie("refreshToken",refreshToken,options)
    .json(new ApiResponse(200, { accessToken, refreshToken }, "tokens refreshed"))
    
})


export { signUp, Login ,logoutUser,getCurrentUser,changePassword,updateProfile,refreshAccessToken};
