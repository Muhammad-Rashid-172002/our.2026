import type { Metadata } from "next";
import LoginScreen from "@/components/LoginScreen";

export const metadata: Metadata = { title: "Only For You ❤️" };

export default function LoginPage() {
  return <LoginScreen />;
}
