import { useParams } from 'react-router';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import axiosClient from '../utils/axiosClient'
import {
  Upload,
  Film,
  AlertCircle,
  CheckCircle,
  Video,
  Clock,
  File,
  Shield,
  Loader2,
  X,
  CloudUpload,
  FileVideo
} from "lucide-react";
import Navbar from '../components/Navbar';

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
        <div className="min-h-screen font-inter relative overflow-hidden" style={{ background: '#0a0a0f' }}>
          <Navbar className="font-inter" />
          {/* Animated Background */}
          <div className="fixed inset-0 opacity-10 pointer-events-none">
            <div className="absolute inset-0" style={{
              backgroundImage: `linear-gradient(to right, rgba(99, 102, 241, 0.07) 1px, transparent 1px),
                               linear-gradient(to bottom, rgba(99, 102, 241, 0.07) 1px, transparent 1px)`,
              backgroundSize: '50px 50px'
            }} />
            <div className="absolute top-1/4 -left-10 w-72 h-72 bg-[#6366f1]/5 rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-1/4 -right-10 w-80 h-80 bg-[#3b82f6]/5 rounded-full blur-3xl animate-pulse delay-1000" />
          </div>

          {/* Header */}
          <header className="sticky top-0 z-50 w-full backdrop-blur-xl" style={{ background: 'rgba(10,10,15,0.95)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="container mx-auto px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-2.5 rounded-xl" style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}>
                    <CloudUpload className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-[#6366f1] via-[#a855f7] to-[#6366f1] bg-clip-text text-transparent">
                      Upload Video Solution
                    </h1>
                    <p className="text-sm text-[#8888a0]">
                      Problem ID: {problemId?.slice(0, 8)}...
                    </p>
                  </div>
                </div>

                <span className="px-3 py-1.5 rounded-lg text-sm text-[#8888a0]" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <Shield className="h-3 w-3 mr-1 inline" />
                  Admin Access
                </span>
              </div>
            </div>
          </header>

          <div className="container mx-auto px-6 py-8 max-w-4xl relative z-10">
            <div className="grid md:grid-cols-3 gap-8">
              {/* Main Upload Card */}
              <div className="md:col-span-2">
                <div className="glass rounded-2xl overflow-hidden">
                  <div className="p-6" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-lg" style={{ background: 'rgba(99,102,241,0.15)' }}>
                        <Film className="h-6 w-6 text-[#6366f1]" />
                      </div>
                      <div>
                        <h3 className="text-[#f0f0f5] font-semibold">Upload Video Explanation</h3>
                        <p className="text-sm text-[#8888a0]">
                          Upload a video solution for this coding problem
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="p-6">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                      {/* File Input Area */}
                      <div className="space-y-3">
                        <label htmlFor="videoFile" className="text-xs font-medium text-[#8888a0] mb-1.5 block">
                          <span className="flex items-center gap-2">
                            <Video className="h-4 w-4 text-[#6366f1]" />
                            Video File
                          </span>
                        </label>
                        <div className="relative">
                          <input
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
                            className="w-full px-3 py-2.5 rounded-xl text-sm text-[#f0f0f5] file:text-[#f0f0f5] file:rounded-md file:px-4 file:py-2 file:border-0 cursor-pointer"
                            style={{ background: 'rgba(255,255,255,0.04)', border: `1px solid ${errors.videoFile ? 'rgba(239,68,68,0.5)' : 'rgba(255,255,255,0.08)'}` }}
                            disabled={uploading}
                          />
                          {errors.videoFile && (
                            <div className="absolute -bottom-6 left-0 flex items-center gap-1.5 text-red-400 text-sm">
                              <AlertCircle className="h-3.5 w-3.5" />
                              {errors.videoFile.message}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Selected File Preview */}
                      {selectedFile && (
                        <div className="rounded-xl p-5" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                          <div className="flex items-center gap-4">
                            <div className="p-3 rounded-lg" style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}>
                              <FileVideo className="h-6 w-6 text-[#6366f1]" />
                            </div>
                            <div className="flex-1 space-y-2">
                              <h4 className="font-semibold text-[#f0f0f5]">{selectedFile.name}</h4>
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2 text-sm text-[#8888a0]">
                                    <File className="h-3.5 w-3.5" />
                                    Size: {formatFileSize(selectedFile.size)}
                                  </div>
                                </div>
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2 text-sm text-[#8888a0]">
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
                                <div className="absolute inset-0 rounded-full blur-lg opacity-30 animate-pulse" style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }} />
                                <Loader2 className="h-5 w-5 text-[#6366f1] animate-spin relative z-10" />
                              </div>
                              <div>
                                <span className="font-medium text-[#f0f0f5]">Uploading to Cloudinary</span>
                                <p className="text-sm text-[#8888a0]">Processing your video...</p>
                              </div>
                            </div>
                            <span className="font-bold text-[#6366f1]">{uploadProgress}%</span>
                          </div>
                          <div className="space-y-2">
                            <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                              <div
                                className="h-full rounded-full transition-all duration-300"
                                style={{
                                  width: `${uploadProgress}%`,
                                  background: 'linear-gradient(135deg, #3b82f6, #6366f1)'
                                }}
                              />
                            </div>
                            <div className="flex justify-between text-xs text-[#555566]">
                              <span>Uploading</span>
                              <span>{uploadProgress === 100 ? 'Processing...' : 'In progress'}</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Error Message */}
                      {errors.root && (
                        <div className="rounded-xl p-4 flex items-start gap-3" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
                          <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
                          <div>
                            <h4 className="font-semibold text-red-300">Upload Failed</h4>
                            <p className="text-red-400 text-sm mt-1">{errors.root.message}</p>
                          </div>
                        </div>
                      )}

                      {/* Success Message */}
                      {uploadedVideo && (
                        <div className="rounded-xl p-4 flex items-start gap-3" style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)' }}>
                          <CheckCircle className="h-5 w-5 text-emerald-400 flex-shrink-0 mt-0.5" />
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
                        </div>
                      )}
                    </form>
                  </div>
                  <div className="p-6" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    <div className="flex items-center justify-between w-full">
                      <button
                        type="button"
                        onClick={() => reset()}
                        className="flex items-center gap-2 px-4 py-2.5 text-[#8888a0] rounded-xl transition-colors"
                        style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                        disabled={uploading}
                      >
                        <X className="h-4 w-4" />
                        Clear
                      </button>
                      <button
                        type="submit"
                        disabled={uploading || !selectedFile}
                        onClick={handleSubmit(onSubmit)}
                        className="flex items-center gap-3 px-8 py-3 text-white rounded-xl font-semibold transition-all duration-300 disabled:opacity-50"
                        style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}
                      >
                        {uploading ? (
                          <>
                            <Loader2 className="h-5 w-5 animate-spin" />
                            Uploading...
                          </>
                        ) : (
                          <>
                            <Upload className="h-5 w-5" />
                            Upload Video
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Info Sidebar */}
              <div className="space-y-6">
                <div className="glass rounded-2xl overflow-hidden">
                  <div className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 rounded-lg" style={{ background: 'rgba(99,102,241,0.15)' }}>
                        <AlertCircle className="h-5 w-5 text-[#6366f1]" />
                      </div>
                      <div>
                        <h3 className="text-[#f0f0f5] font-semibold">Requirements</h3>
                        <p className="text-sm text-[#8888a0]">File specifications</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm text-[#8888a0]" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                        <div className="h-2 w-2 rounded-full bg-emerald-500" />
                        Max size: 100MB
                      </div>
                      <div className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm text-[#8888a0]" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                        <div className="h-2 w-2 rounded-full bg-emerald-500" />
                        Formats: MP4, WebM, MOV
                      </div>
                      <div className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm text-[#8888a0]" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                        <div className="h-2 w-2 rounded-full bg-emerald-500" />
                        HD quality recommended
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <style jsx global>{`
            .glass {
              background: rgba(255,255,255,0.03);
              backdrop-filter: blur(20px);
              -webkit-backdrop-filter: blur(20px);
              border: 1px solid rgba(255,255,255,0.06);
            }
          `}</style>
        </div>
      );
    }


    export default AdminUpload;
