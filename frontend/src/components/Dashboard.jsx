import { useAuth } from "../context/AuthContext";
import { Footer } from "./Footer";
import { Hero } from "./Hero";
import { Navbar } from "./Navbar";

const Dashboard = () => {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen">
      <Navbar />
      <Hero />
      <Footer />
    </div>
  );
};

export default Dashboard;
