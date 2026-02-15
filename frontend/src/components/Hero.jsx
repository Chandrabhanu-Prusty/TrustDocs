import { ProductPreviewCard } from "./ProductPreviewCard";
import heroBackground from "../assets/557abbcaff2cb31cb73639a31e4e6c0df2ff0ad7.png";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export function Hero() {
  const { user } = useAuth();
  const navigate = useNavigate();
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src={heroBackground}
          alt="Hero background"
          className="w-full h-full object-cover blur-sm"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900/70 via-gray-900/65 to-blue-900/60" />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-24 md:py-32 w-full">
        <div className="grid md:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left Side - Marketing Content */}
          <div className="space-y-8">
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-tight">
              Understand Documents. With Proof.
            </h1>

            <p className="text-lg md:text-xl text-white/90 leading-relaxed max-w-xl">
              TrustDocs explains legal, financial, and medical documents in
              simple language and shows exactly where each answer comes from.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => navigate("/trustdocs")}
                className="px-8 py-4 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/30"
              >
                Get Started
              </button>
              <button className="px-8 py-4 bg-transparent text-white border-2 border-white/30 rounded-lg font-semibold hover:bg-white/10 backdrop-blur-sm transition-colors">
                See Demo
              </button>
            </div>
          </div>

          {/* Right Side - Product Preview Card */}
          <div className="hidden md:block">
            <ProductPreviewCard />
          </div>
        </div>
      </div>
    </section>
  );
}
