import { Upload, MessageSquare, Eye, ChevronDown } from 'lucide-react';
import { useState } from 'react';

export function ProductPreviewCard() {
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    {
      icon: Upload,
      title: 'Upload your document',
      description: 'Drag and drop your legal, financial, or medical documents. We support PDF, Word, and scanned images—all processed securely.',
    },
    {
      icon: MessageSquare,
      title: 'Ask questions',
      description: 'Ask anything in plain language. No legal jargon or complex terms required. Our AI understands context and intent.',
    },
    {
      icon: Eye,
      title: 'See the evidence',
      description: 'We explain the answer in simple terms and highlight the exact source text from your document for verification and trust.',
    },
  ];

  return (
    <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-2xl">
      {/* Card Header */}
      <div className="mb-6">
        <h3 className="text-white font-semibold text-xl mb-2">How it Works</h3>
        <p className="text-white/60 text-sm">Simple steps to understand complex documents</p>
      </div>

      {/* Vertical Steps with Toggle */}
      <div className="space-y-3">
        {steps.map((step, index) => (
          <div
            key={index}
            className={`rounded-xl border transition-all ${
              activeStep === index
                ? 'bg-white/10 border-white/30'
                : 'bg-white/5 border-white/10'
            }`}
          >
            <button
              onClick={() => setActiveStep(activeStep === index ? null : index)}
              className="w-full flex items-center justify-between p-4 text-left"
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
                  activeStep === index ? 'bg-blue-600' : 'bg-white/10'
                }`}>
                  <step.icon className="w-5 h-5 text-white" />
                </div>
                <span className="text-white font-medium">{index + 1}. {step.title}</span>
              </div>
              <ChevronDown
                className={`w-5 h-5 text-white/60 transition-transform ${
                  activeStep === index ? 'rotate-180' : ''
                }`}
              />
            </button>
            
            {activeStep === index && (
              <div className="px-4 pb-4 pt-0">
                <p className="text-white/80 text-sm leading-relaxed pl-13">
                  {step.description}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
