import { Suspense } from "react";
import LoginForm from "./LoginForm";

export default function AdminLogin() {
  return (
    <div className="flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm">
        <h1 className="font-display text-3xl text-[#F2CE84] mb-2">Admin</h1>
        <p className="text-[#A79E8E] text-sm mb-8">Loja Photo Stillo</p>

        <Suspense fallback={null}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
