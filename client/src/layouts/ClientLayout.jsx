import AppLayout from "../components/layout/AppLayout";

const navigation = [
  { label: "Dashboard", href: "#page-top", icon: "dashboard" },
  { label: "Map", href: "#map", icon: "map" },
  { label: "Sites", href: "#sites", icon: "sites" },
  { label: "Interventions", href: "#interventions", icon: "interventions" },
];

export default function ClientLayout() {
  return <AppLayout role="client" navigation={navigation} />;
}
