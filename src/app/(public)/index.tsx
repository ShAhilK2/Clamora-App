import SignIn from "@/src/components/clerk/SignIn";

export default function Index() {
  return (
    <>
 
    <SignIn signUpUrl="/sign-up" scheme="clamora" homeUrl="(protected)"/>
  
    </>
  );
}
