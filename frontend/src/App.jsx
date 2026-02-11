import {Routes, Route ,Navigate} from "react-router";
import Login from "./Pages/Login"
import Signup from "./Pages/Signup";
import Homepage from "./Pages/Homepage";
import { useDispatch, useSelector } from 'react-redux';
import { checkAuth } from "./authSlice";
import { useEffect } from "react";
import Admin from "./Pages/Admin"
import ProblemPage from "./Pages/ProblemPage"
import AdminPanel from "./components/AdminPanel";
import AdminDelete from "./components/AdminDelete"
import AdminUpload from "./components/AdminUpload"
import AdminVideo from "./components/AdminVideo";
import AdminUpdate from "./components/AdminUpdate";
import { Spinner } from "@/components/ui/spinner";
import ForgotPassword from "./Pages/ForgetPassword";
import ResetPassword from "./Pages/ResetPassword";
import { Toaster } from "sonner";
import ProfilePage from "./Pages/ProfilePage";
import AdminUpdateList from "./components/AdminUploadList";

// function App(){
  
//   const dispatch = useDispatch();
//   const {isAuthenticated,user,loading} = useSelector((state)=>state.auth);

//   // check initial authentication
//   useEffect(() => {
//     dispatch(checkAuth());
//   }, [dispatch]);

//   //mene yha se dispatch hataya h [isme dispatch aayega]


  
//   if (loading) {
//     return <div className="min-h-screen flex items-center justify-center">
//       <Spinner size="lg" />
//     </div>;
//   }

//   return(
//   <>
//   <Toaster  richColors position="top-right"/>
//     <Routes>
//       <Route path="/" element={isAuthenticated ?<Homepage></Homepage>:<Navigate to="/signup" />}></Route>
//       <Route path="/login" element={isAuthenticated?<Navigate to="/" />:<Login></Login>}></Route>
//       <Route path="/signup" element={isAuthenticated?<Navigate to="/" />:<Signup></Signup>}></Route>
//       <Route path="/admin" element={isAuthenticated && user?.role === 'admin' ? <Admin /> : <Navigate to="/" />} />
//       <Route path="/admin/create" element={isAuthenticated && user?.role === 'admin' ? <AdminPanel /> : <Navigate to="/" />} />
//       <Route path="/admin/delete" element={isAuthenticated && user?.role === 'admin' ? <AdminDelete /> : <Navigate to="/" />} />
//       <Route path="/admin/video" element={isAuthenticated && user?.role === 'admin' ? <AdminVideo /> : <Navigate to="/" />} />
//       <Route path="/admin/upload/:problemId" element={isAuthenticated && user?.role === 'admin' ? <AdminUpload /> : <Navigate to="/" />} />
//       <Route path="/problem/:problemId" element={<ProblemPage/>}></Route>
//       <Route path="/forgot-password" element={<ForgotPassword/>}></Route>
//       <Route path="/reset-password/:token" element={<ResetPassword/>}></Route>
       
//     </Routes>
//   </>
//   )
// }

// export default App;

function App() {
  const dispatch = useDispatch();
  const { isAuthenticated, user, loading } = useSelector(
    (state) => state.auth
  );

  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  return (
    <>
      {/* ✅ ALWAYS mounted */}
      <Toaster richColors position="top-right" />

      {loading ? (
        <div className="min-h-screen flex items-center justify-center">
          <Spinner size="lg" />
        </div>
      ) : (
        <Routes>
          <Route
            path="/"
            element={
              isAuthenticated ? <Homepage /> : <Navigate to="/signup" />
            }
          />
          <Route
            path="/login"
            element={
              isAuthenticated ? <Navigate to="/" /> : <Login />
            }
          />
          <Route
            path="/signup"
            element={
              isAuthenticated ? <Navigate to="/" /> : <Signup />
            }
          />
          <Route
            path="/admin"
            element={
              isAuthenticated && user?.role === "admin"
                ? <Admin />
                : <Navigate to="/" />
            }
          />
          <Route
            path="/admin/create"
            element={
              isAuthenticated && user?.role === "admin"
                ? <AdminPanel />
                : <Navigate to="/" />
            }
          />
          <Route
            path="/admin/update"
            element={
            isAuthenticated && user?.role === "admin"
           ? <AdminUpdateList />  // New component that lists problems
             : <Navigate to="/" />
            }
         />
          <Route
            path="/admin/update/:id"
            element={
              isAuthenticated && user?.role === "admin"
                ? <AdminUpdate />
                : <Navigate to="/" />
            }
          />
          <Route
            path="/admin/delete"
            element={
              isAuthenticated && user?.role === "admin"
                ? <AdminDelete />
                : <Navigate to="/" />
            }
          />
          <Route
            path="/admin/video"
            element={
              isAuthenticated && user?.role === "admin"
                ? <AdminVideo />
                : <Navigate to="/" />
            }
          />
          <Route
            path="/admin/upload/:problemId"
            element={
              isAuthenticated && user?.role === "admin"
                ? <AdminUpload />
                : <Navigate to="/" />
            }
          />
          <Route path="/problem/:problemId" element={<ProblemPage />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/profile/:userId" element={<ProfilePage />} />
        </Routes>
      )}
    </>
  );
}
export default App;