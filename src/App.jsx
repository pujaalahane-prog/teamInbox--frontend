import { Navigate, Route, Routes } from "react-router-dom";

import Login from "./pages/Login/Login";
import Inbox from "./pages/Inbox/Inbox";
import Employees from "./pages/Employees/Employees";

import ProtectedRoute from "./components/common/ProtectedRoute";
import AdminRoute from "./components/common/AdminRoute";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/inbox" element={<Inbox />} />

        <Route element={<AdminRoute />}>
          <Route path="/employees" element={<Employees />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/inbox" replace />} />

      <Route path="*" element={<Navigate to="/inbox" replace />} />
    </Routes>
  );
}

export default App;

// import { useEffect, useState } from "react";
// import api from "./services/api";

// function App() {
//   const [status, setStatus] = useState("Checking backend...");

// useEffect(() => {
//   api
//     .get("/health")
//     .then((response) => {
//       console.log("Backend Response:", response.data);
//       setStatus(response.data.message);
//     })
//     .catch((error) => {
//       console.error("Backend Error:", error);

//       if (error.response) {
//         setStatus(`Backend Error: ${error.response.status}`);
//       } else if (error.request) {
//         setStatus("Backend Not Reachable");
//       } else {
//         setStatus(error.message);
//       }
//     });
// }, []);

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gray-100">
//       <div className="rounded-xl border bg-white p-8 shadow-sm">
//         <h1 className="text-2xl font-bold">GPGS Connect</h1>
//         <p className="mt-3 text-gray-600">{status}</p>
//       </div>
//     </div>
//   );
// }

// export default App;
