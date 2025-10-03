import { RideTypeCard } from "../RideTypeCard";
import { useState } from "react";
import sedanImg from "@assets/generated_images/Sedan_car_illustration_8cba038c.png";

export default function RideTypeCardExample() {
  const [selected, setSelected] = useState("ApexGo");

  return (
    <div className="space-y-4 p-4 max-w-md">
      <RideTypeCard
        type="ApexGo"
        price="45"
        eta="2 min away"
        capacity="1-4 passengers"
        imageUrl={sedanImg}
        selected={selected === "ApexGo"}
        onClick={() => setSelected("ApexGo")}
      />
    </div>
  );
}
