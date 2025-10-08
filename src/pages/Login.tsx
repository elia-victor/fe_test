import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await login(username, password);
    if (success) navigate("/");
    else setError("Invalid username or password");
  };

  return (
    <div className="flex h-screen">
      <div className="w-1/2 flex flex-col justify-center items-center bg-white">
        <div className="mb-8 flex items-center justify-center">
          <img
            src="/src/assets/Logo.png"
            alt="App Logo"
            className="w-48 h-24 object-contain"
          />
        </div>

        <form onSubmit={handleSubmit} className="w-2/3 max-w-sm">
          <label className="block mb-2 text-sm font-medium">Username</label>
          <input
            className="w-full p-2 border rounded mb-4"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <label className="block mb-2 text-sm font-medium">Password</label>
          <input
            type="password"
            className="w-full p-2 border rounded mb-6"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

          <button
            type="submit"
            className="w-full bg-gray-800 text-white px-6 py-2 rounded hover:bg-gray-900"
          >
            Login
          </button>
        </form>
      </div>

      <img
        src="/src/assets/illustration.jpeg"
        alt="Illustration"
        className="w-1/2 object-cover"
      />
    </div>
  );
}
