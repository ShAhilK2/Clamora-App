import SignOutButton from "@/src/components/clerk/SignOutButton";
import { Text, View } from "react-native";

export default function Index() {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >

      <Text className="text-3xl text-red-600 text-center">hOME</Text>
      <SignOutButton />
    </View>
  );
}
