import { SignUp } from "@/src/components/clerk/SignUp";

export default function SignUpScreen() {
    return (
        <SignUp signInUrl="/" scheme="clamora" homeUrl="(protected)"/>
    )
}