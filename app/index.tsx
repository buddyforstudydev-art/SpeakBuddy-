import { Redirect } from "expo-router";

/** Send the app root to the default Learn destination. */
export default function IndexRoute() {
  return <Redirect href="/(tabs)/learn" />;
}
