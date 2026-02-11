// import { useParams } from 'react-router';
// import React, { useState } from 'react';
// import { useForm } from 'react-hook-form';
// import axios from 'axios';
// import axiosClient from '../utils/axiosClient'
// import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Button } from "@/components/ui/button";
// import { Alert } from "@/components/ui/alert";
// import { Progress } from "@/components/ui/progress";

// function AdminUpload(){
    
//     const {problemId}  = useParams();
    
//     const [uploading, setUploading] = useState(false);
//     const [uploadProgress, setUploadProgress] = useState(0);
//     const [uploadedVideo, setUploadedVideo] = useState(null);
    
//       const {
//         register,
//         handleSubmit,
//         watch,
//         formState: { errors },
//         reset,
//         setError,
//         clearErrors
//       } = useForm();
    
//       const selectedFile = watch('videoFile')?.[0];
    
//       // Upload video to Cloudinary
//       const onSubmit = async (data) => {
//         const file = data.videoFile[0];
        
//         setUploading(true);
//         setUploadProgress(0);
//         clearErrors();
    
//         try {
//           // Step 1: Get upload signature from backend
//           const signatureResponse = await axiosClient.get(`/video/create/${problemId}`);
//           const { signature, timestamp, public_id, api_key, cloud_name, upload_url } = signatureResponse.data;
    
//           // Step 2: Create FormData for Cloudinary upload
//           const formData = new FormData();
//           formData.append('file', file);
//           formData.append('signature', signature);
//           formData.append('timestamp', timestamp);
//           formData.append('public_id', public_id);
//           formData.append('api_key', api_key);
    
//           // Step 3: Upload directly to Cloudinary
//           const uploadResponse = await axios.post(upload_url, formData, {
//             headers: {
//               'Content-Type': 'multipart/form-data',
//             },
//             onUploadProgress: (progressEvent) => {
//               const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
//               setUploadProgress(progress);
//             },
//           });
    
//           const cloudinaryResult = uploadResponse.data;
    
//           // Step 4: Save video metadata to backend
//           const metadataResponse = await axiosClient.post('/video/save', {
//             problemId:problemId,
//             cloudinaryPublicId: cloudinaryResult.public_id,
//             secureUrl: cloudinaryResult.secure_url,
//             duration: cloudinaryResult.duration,
//           });
    
//           setUploadedVideo(metadataResponse.data.videoSolution);
//           reset(); // Reset form after successful upload
          
//         } catch (err) {
//           console.error('Upload error:', err);
//           setError('root', {
//             type: 'manual',
//             message: err.response?.data?.message || 'Upload failed. Please try again.'
//           });
//         } finally {
//           setUploading(false);
//           setUploadProgress(0);
//         }
//       };
    
//       // Format file size
//       const formatFileSize = (bytes) => {
//         if (bytes === 0) return '0 Bytes';
//         const k = 1024;
//         const sizes = ['Bytes', 'KB', 'MB', 'GB'];
//         const i = Math.floor(Math.log(bytes) / Math.log(k));
//         return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
//       };
    
//       // Format duration
//       const formatDuration = (seconds) => {
//         const mins = Math.floor(seconds / 60);
//         const secs = Math.floor(seconds % 60);
//         return `${mins}:${secs.toString().padStart(2, '0')}`;
//       };
    
//       return (
//         <div className="max-w-md mx-auto p-6">
//           <Card>
//             <CardHeader>
//               <CardTitle>Upload Video</CardTitle>
//             </CardHeader>
//             <CardContent>
//               <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
//                 {/* File Input */}
//                 <div className="space-y-2">
//                   <Label htmlFor="videoFile">Choose video file</Label>
//                   <Input
//                     id="videoFile"
//                     type="file"
//                     accept="video/*"
//                     {...register('videoFile', {
//                       required: 'Please select a video file',
//                       validate: {
//                         isVideo: (files) => {
//                           if (!files || !files[0]) return 'Please select a video file';
//                           const file = files[0];
//                           return file.type.startsWith('video/') || 'Please select a valid video file';
//                         },
//                         fileSize: (files) => {
//                           if (!files || !files[0]) return true;
//                           const file = files[0];
//                           const maxSize = 100 * 1024 * 1024; // 100MB
//                           return file.size <= maxSize || 'File size must be less than 100MB';
//                         }
//                       }
//                     })}
//                     className={errors.videoFile ? 'border-destructive' : ''}
//                     disabled={uploading}
//                   />
//                   {errors.videoFile && (
//                     <span className="text-destructive text-sm">{errors.videoFile.message}</span>
//                   )}
//                 </div>
    
//                 {/* Selected File Info */}
//                 {selectedFile && (
//                   <Alert>
//                     <div>
//                       <h3 className="font-bold">Selected File:</h3>
//                       <p className="text-sm">{selectedFile.name}</p>
//                       <p className="text-sm">Size: {formatFileSize(selectedFile.size)}</p>
//                     </div>
//                   </Alert>
//                 )}
    
//                 {/* Upload Progress */}
//                 {uploading && (
//                   <div className="space-y-2">
//                     <div className="flex justify-between text-sm">
//                       <span>Uploading...</span>
//                       <span>{uploadProgress}%</span>
//                     </div>
//                     <Progress value={uploadProgress} />
//                   </div>
//                 )}
    
//                 {/* Error Message */}
//                 {errors.root && (
//                   <Alert variant="destructive">
//                     <span>{errors.root.message}</span>
//                   </Alert>
//                 )}
    
//                 {/* Success Message */}
//                 {uploadedVideo && (
//                   <Alert variant="success">
//                     <div>
//                       <h3 className="font-bold">Upload Successful!</h3>
//                       <p className="text-sm">Duration: {formatDuration(uploadedVideo.duration)}</p>
//                       <p className="text-sm">Uploaded: {new Date(uploadedVideo.uploadedAt).toLocaleString()}</p>
//                     </div>
//                   </Alert>
//                 )}
//               </form>
//             </CardContent>
//             <CardFooter className="justify-end">
//               <Button
//                 type="submit"
//                 disabled={uploading}
//                 onClick={handleSubmit(onSubmit)}
//               >
//                 {uploading ? 'Uploading...' : 'Upload Video'}
//               </Button>
//             </CardFooter>
//           </Card>
//         </div>
//     );
// }


// export default AdminUpload;

import { useParams } from 'react-router';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import axiosClient from '../utils/axiosClient'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { 
  Upload, 
  Film, 
  AlertCircle, 
  CheckCircle, 
  Cloud, 
  Video, 
  Clock, 
  File, 
  Shield,
  Sparkles,
  Loader2,
  X,
  ChevronRight,
  CloudUpload,
  FileVideo
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

function AdminUpload(){
    
    const {problemId}  = useParams();
    
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [uploadedVideo, setUploadedVideo] = useState(null);
    
      const {
        register,
        handleSubmit,
        watch,
        formState: { errors },
        reset,
        setError,
        clearErrors
      } = useForm();
    
      const selectedFile = watch('videoFile')?.[0];
    
      // Upload video to Cloudinary
      const onSubmit = async (data) => {
        const file = data.videoFile[0];
        
        setUploading(true);
        setUploadProgress(0);
        clearErrors();
    
        try {
          // Step 1: Get upload signature from backend
          const signatureResponse = await axiosClient.get(`/video/create/${problemId}`);
          const { signature, timestamp, public_id, api_key, cloud_name, upload_url } = signatureResponse.data;
    
          // Step 2: Create FormData for Cloudinary upload
          const formData = new FormData();
          formData.append('file', file);
          formData.append('signature', signature);
          formData.append('timestamp', timestamp);
          formData.append('public_id', public_id);
          formData.append('api_key', api_key);
    
          // Step 3: Upload directly to Cloudinary
          const uploadResponse = await axios.post(upload_url, formData, {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
            onUploadProgress: (progressEvent) => {
              const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
              setUploadProgress(progress);
            },
          });
    
          const cloudinaryResult = uploadResponse.data;
    
          // Step 4: Save video metadata to backend
          const metadataResponse = await axiosClient.post('/video/save', {
            problemId:problemId,
            cloudinaryPublicId: cloudinaryResult.public_id,
            secureUrl: cloudinaryResult.secure_url,
            duration: cloudinaryResult.duration,
          });
    
          setUploadedVideo(metadataResponse.data.videoSolution);
          reset(); // Reset form after successful upload
          
        } catch (err) {
          console.error('Upload error:', err);
          setError('root', {
            type: 'manual',
            message: err.response?.data?.message || 'Upload failed. Please try again.'
          });
        } finally {
          setUploading(false);
          setUploadProgress(0);
        }
      };
    
      // Format file size
      const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
      };
    
      // Format duration
      const formatDuration = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
      };
    
      return (
        <div className="min-h-screen bg-[#121212] relative overflow-hidden">
          {/* Animated Background */}
          <div className="fixed inset-0 opacity-10 pointer-events-none">
            <div className="absolute inset-0" style={{
              backgroundImage: `linear-gradient(to right, rgba(120, 119, 198, 0.1) 1px, transparent 1px),
                               linear-gradient(to bottom, rgba(120, 119, 198, 0.1) 1px, transparent 1px)`,
              backgroundSize: '50px 50px'
            }} />
            <div className="absolute top-1/4 -left-10 w-72 h-72 bg-purple-500/5 rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-1/4 -right-10 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl animate-pulse delay-1000" />
          </div>

          {/* Header */}
          <header className="sticky top-0 z-50 w-full border-b border-slate-800/50 bg-[#121212]/95 backdrop-blur-xl">
            <div className="container mx-auto px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-2.5 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 shadow-lg shadow-purple-500/20">
                    <CloudUpload className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
                      Upload Video Solution
                    </h1>
                    <p className="text-sm text-slate-400">
                      Problem ID: {problemId?.slice(0, 8)}...
                    </p>
                  </div>
                </div>
                
                <Badge className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-300 border-purple-800">
                  <Shield className="h-3 w-3 mr-1" />
                  Admin Access
                </Badge>
              </div>
            </div>
          </header>

          <div className="container mx-auto px-6 py-8 max-w-4xl relative z-10">
            <div className="grid md:grid-cols-3 gap-8">
              {/* Main Upload Card */}
              <div className="md:col-span-2">
                <Card className="bg-slate-900/50 border-slate-800/50 shadow-xl shadow-purple-500/5 backdrop-blur-sm overflow-hidden">
                  <CardHeader className="border-b border-slate-800/50">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20">
                        <Film className="h-6 w-6 text-purple-400" />
                      </div>
                      <div>
                        <CardTitle className="text-white">Upload Video Explanation</CardTitle>
                        <p className="text-sm text-slate-400">
                          Upload a video solution for this coding problem
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                      {/* File Input Area */}
                      <div className="space-y-3">
                        <Label htmlFor="videoFile" className="text-slate-300 flex items-center gap-2">
                          <Video className="h-4 w-4 text-purple-400" />
                          Video File
                        </Label>
                        <div className="relative">
                          <Input
                            id="videoFile"
                            type="file"
                            accept="video/*"
                            {...register('videoFile', {
                              required: 'Please select a video file',
                              validate: {
                                isVideo: (files) => {
                                  if (!files || !files[0]) return 'Please select a video file';
                                  const file = files[0];
                                  return file.type.startsWith('video/') || 'Please select a valid video file';
                                },
                                fileSize: (files) => {
                                  if (!files || !files[0]) return true;
                                  const file = files[0];
                                  const maxSize = 100 * 1024 * 1024; // 100MB
                                  return file.size <= maxSize || 'File size must be less than 100MB';
                                }
                              }
                            })}
                            className={`bg-slate-900 border-2 ${errors.videoFile ? 'border-rose-500/50' : 'border-slate-700'} text-white file:text-white file:bg-slate-800 file:border-0 file:rounded-md file:px-4 file:py-2 hover:file:bg-slate-700 cursor-pointer`}
                            disabled={uploading}
                          />
                          {errors.videoFile && (
                            <div className="absolute -bottom-6 left-0 flex items-center gap-1.5 text-rose-400 text-sm">
                              <AlertCircle className="h-3.5 w-3.5" />
                              {errors.videoFile.message}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Selected File Preview */}
                      {selectedFile && (
                        <div className="rounded-xl border-2 border-slate-800/50 bg-slate-900/50 p-5">
                          <div className="flex items-center gap-4">
                            <div className="p-3 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30">
                              <FileVideo className="h-6 w-6 text-purple-400" />
                            </div>
                            <div className="flex-1 space-y-2">
                              <h4 className="font-semibold text-white">{selectedFile.name}</h4>
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2 text-sm text-slate-400">
                                    <File className="h-3.5 w-3.5" />
                                    Size: {formatFileSize(selectedFile.size)}
                                  </div>
                                </div>
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2 text-sm text-slate-400">
                                    <Clock className="h-3.5 w-3.5" />
                                    Type: {selectedFile.type.split('/')[1].toUpperCase()}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Upload Progress */}
                      {uploading && (
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="relative">
                                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full blur-lg opacity-30 animate-pulse" />
                                <Loader2 className="h-5 w-5 text-blue-400 animate-spin relative z-10" />
                              </div>
                              <div>
                                <span className="font-medium text-white">Uploading to Cloudinary</span>
                                <p className="text-sm text-slate-400">Processing your video...</p>
                              </div>
                            </div>
                            <span className="font-bold text-cyan-400">{uploadProgress}%</span>
                          </div>
                          <div className="space-y-2">
                            <Progress 
                              value={uploadProgress} 
                              className="h-2 bg-slate-800 [&>div]:bg-gradient-to-r [&>div]:from-blue-500 [&>div]:to-cyan-500"
                            />
                            <div className="flex justify-between text-xs text-slate-500">
                              <span>Uploading</span>
                              <span>{uploadProgress === 100 ? 'Processing...' : 'In progress'}</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Error Message */}
                      {errors.root && (
                        <Alert className="bg-gradient-to-r from-rose-900/30 to-red-900/30 border-rose-800/50">
                          <AlertCircle className="h-5 w-5 text-rose-400" />
                          <div>
                            <h4 className="font-semibold text-rose-300">Upload Failed</h4>
                            <p className="text-rose-400 text-sm mt-1">{errors.root.message}</p>
                          </div>
                        </Alert>
                      )}

                      {/* Success Message */}
                      {uploadedVideo && (
                        <Alert className="bg-gradient-to-r from-emerald-900/30 to-teal-900/30 border-emerald-800/50">
                          <CheckCircle className="h-5 w-5 text-emerald-400" />
                          <div>
                            <h4 className="font-semibold text-emerald-300">Upload Successful!</h4>
                            <div className="grid grid-cols-2 gap-4 mt-2">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2 text-sm text-emerald-400">
                                  <Clock className="h-3.5 w-3.5" />
                                  Duration: {formatDuration(uploadedVideo.duration)}
                                </div>
                              </div>
                              <div className="space-y-1">
                                <div className="flex items-center gap-2 text-sm text-emerald-400">
                                  <File className="h-3.5 w-3.5" />
                                  Uploaded: {new Date(uploadedVideo.uploadedAt).toLocaleDateString()}
                                </div>
                              </div>
                            </div>
                          </div>
                        </Alert>
                      )}
                    </form>
                  </CardContent>
                  <CardFooter className="border-t border-slate-800/50 p-6">
                    <div className="flex items-center justify-between w-full">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => reset()}
                        className="border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
                        disabled={uploading}
                      >
                        <X className="h-4 w-4 mr-2" />
                        Clear
                      </Button>
                      <Button
                        type="submit"
                        disabled={uploading || !selectedFile}
                        onClick={handleSubmit(onSubmit)}
                        className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white shadow-lg shadow-purple-500/25 px-8 py-6"
                      >
                        {uploading ? (
                          <>
                            <Loader2 className="h-5 w-5 mr-3 animate-spin" />
                            Uploading...
                          </>
                        ) : (
                          <>
                            <Upload className="h-5 w-5 mr-3" />
                            Upload Video
                          </>
                        )}
                      </Button>
                    </div>
                  </CardFooter>
                </Card>
              </div>

              {/* Info Sidebar */}
              <div className="space-y-6">
                
                <Card className="bg-slate-900/50 border-slate-800/50 shadow-xl shadow-purple-500/5 backdrop-blur-sm">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20">
                        <AlertCircle className="h-5 w-5 text-purple-400" />
                      </div>
                      <div>
                        <CardTitle className="text-white">Requirements</CardTitle>
                        <p className="text-sm text-slate-400">File specifications</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="space-y-2">
                      <Badge variant="outline" className="w-full justify-start border-slate-700 text-slate-300 bg-slate-800/30">
                        <div className="h-2 w-2 rounded-full bg-emerald-500 mr-2" />
                        Max size: 100MB
                      </Badge>
                      <Badge variant="outline" className="w-full justify-start border-slate-700 text-slate-300 bg-slate-800/30">
                        <div className="h-2 w-2 rounded-full bg-emerald-500 mr-2" />
                        Formats: MP4, WebM, MOV
                      </Badge>
                      <Badge variant="outline" className="w-full justify-start border-slate-700 text-slate-300 bg-slate-800/30">
                        <div className="h-2 w-2 rounded-full bg-emerald-500 mr-2" />
                        HD quality recommended
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

               
              
              </div>
            </div>
          </div>
        </div>
      );
    }
    
    
    export default AdminUpload;