import MapView from "../../components/map/MapView";


export default function ClientDashboard() {
   return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">
        GeoAssist Map
      </h1>

      <MapView />
    </div>
  );
}