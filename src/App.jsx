import DynamicUserForm from "../src/components/DynamicUserForm";
import { ToastContainer } from "react-toastify";

function App() {
  return (
    <main className="min-h-screen bg-slate-100 p-6">
      <DynamicUserForm />
      <ToastContainer
        position="top-right"
        autoClose={2500}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="light"
        toastStyle={{ zIndex: 9999 }}
        style={{ zIndex: 9999 }}
      />
    </main>
  );
}

export default App;
