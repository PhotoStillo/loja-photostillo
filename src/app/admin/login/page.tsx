import { Suspense } from "react";
import LoginForm from "./LoginForm";

export default function AdminLogin() {
  return (
    <div className="min-h-screen bg-[#F2EDE8] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <h1 className="font-display text-3xl text-[#1A1A18] mb-2">Admin</h1>
        <p className="text-[#1A1A18]/60 text-sm mb-8">Loja Photo Stillo</p>

        <Suspense fallback={null}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
