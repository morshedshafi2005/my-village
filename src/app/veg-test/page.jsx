import {
  CoconutPalm,
  BetelNutPalm,
  BambooGrove,
} from "../../components/village/Vegetation";

export default function VegTest() {
  return (
    <div
      style={{
        position: "relative",
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
        background: "linear-gradient(#cfe0e6, #f1e6c8 70%, #8aa05a 70%)",
      }}
    >
      <CoconutPalm style={{ left: "10%", height: "55vh" }} />
      <BetelNutPalm style={{ left: "30%", height: "50vh" }} />
      <BambooGrove style={{ left: "50%", height: "45vh" }} />
      <CoconutPalm style={{ left: "75%", height: "40vh" }} />
    </div>
  );
}