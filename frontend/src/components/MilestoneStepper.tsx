import { Check, Loader2, Circle, AlertCircle } from "lucide-react";

export type StepStatus = "pending" | "active" | "completed" | "error";

export interface Step {
  id: number;
  label: string;
  status: StepStatus;
  description?: string;
}

interface MilestoneStepperProps {
  steps: Step[];
}

export default function MilestoneStepper({ steps }: MilestoneStepperProps) {
  return (
    <div className="w-full max-w-3xl mx-auto py-8">
      <div className="relative">
        {steps.map((step, idx) => {
          const isLast = idx === steps.length - 1;
          return (
            <div key={step.id} className="flex items-start mb-0">
              {/* Icon + connector */}
              <div className="flex flex-col items-center mr-4">
                <div
                  className={`
                    flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all duration-500 ease-in-out
                    ${step.status === "completed"
                      ? "bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-500/30"
                      : step.status === "active"
                        ? "bg-blue-500 border-blue-500 text-white shadow-lg shadow-blue-500/30 animate-pulse"
                        : step.status === "error"
                          ? "bg-red-500 border-red-500 text-white shadow-lg shadow-red-500/30"
                          : "bg-gray-800 border-gray-600 text-gray-500"
                    }
                  `}
                >
                  {step.status === "completed" ? (
                    <Check className="w-6 h-6" />
                  ) : step.status === "active" ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : step.status === "error" ? (
                    <AlertCircle className="w-6 h-6" />
                  ) : (
                    <Circle className="w-5 h-5" />
                  )}
                </div>
                {!isLast && (
                  <div
                    className={`w-0.5 h-16 transition-all duration-500 ${
                      step.status === "completed"
                        ? "bg-emerald-500"
                        : step.status === "active"
                          ? "bg-gradient-to-b from-blue-500 to-gray-700"
                          : "bg-gray-700"
                    }`}
                  />
                )}
              </div>
              {/* Text */}
              <div className="pt-2 pb-8">
                <h3
                  className={`text-lg font-semibold transition-colors duration-300 ${
                    step.status === "completed"
                      ? "text-emerald-400"
                      : step.status === "active"
                        ? "text-blue-400"
                        : step.status === "error"
                          ? "text-red-400"
                          : "text-gray-500"
                  }`}
                >
                  {step.label}
                </h3>
                {step.description && (
                  <p
                    className={`text-sm mt-1 ${
                      step.status === "active"
                        ? "text-blue-300"
                        : step.status === "completed"
                          ? "text-emerald-300/70"
                          : step.status === "error"
                            ? "text-red-300/70"
                            : "text-gray-600"
                    }`}
                  >
                    {step.description}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
