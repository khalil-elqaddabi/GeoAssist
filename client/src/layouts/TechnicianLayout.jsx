import AppLayout from "../components/layout/AppLayout";

const navigation = [
  { label: "Dashboard", href: "#page-top", icon: "dashboard" },
  { label: "Intervention map", href: "#map", icon: "map" },
  { label: "Nearby work", href: "#nearby", icon: "map" },
  { label: "Active intervention", href: "#active", icon: "work" },
  { label: "Notes", href: "#notes", icon: "interventions" },
];

export default function TechnicianLayout() {
  return <AppLayout role="technicien" navigation={navigation} />;
}
