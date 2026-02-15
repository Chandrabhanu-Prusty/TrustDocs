export function Footer() {
  return (
    <footer className="bg-gray-50 border-t border-gray-200 py-12">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-center items-center gap-6 mb-6">
          <a href="#privacy" className="text-gray-600 hover:text-blue-600 transition-colors">
            Privacy Policy
          </a>
          <a href="#terms" className="text-gray-600 hover:text-blue-600 transition-colors">
            Terms of Service
          </a>
          <a href="#contact" className="text-gray-600 hover:text-blue-600 transition-colors">
            Contact Us
          </a>
        </div>
        <p className="text-center text-gray-500 text-sm">
          © 2026 TrustDocs. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
