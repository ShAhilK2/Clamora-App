import { ClerkProvider, useAuth } from "@clerk/clerk-expo";
import { tokenCache } from '@clerk/clerk-expo/token-cache';
import { Stack } from "expo-router";
import "../global.css";



const RootLayoutWithAuth = ()=>{
  const{isSignedIn,isLoaded} = useAuth();

  if(!isLoaded){
    return null;
  }

  return <Stack>
    <Stack.Screen name="(public)" />
    <Stack.Screen name="(protected)" />
    </Stack>;
}

export default function RootLayout() {
  return (
    <ClerkProvider tokenCache={tokenCache} 
    publishableKey={process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY}>
      <RootLayoutWithAuth />
    </ClerkProvider>
  );}
