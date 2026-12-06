import { Link } from "react-router-dom";
import heroBanner from "../../assets/Hero-ecommerce-Home.png";

export default function Hero() {
  return (
    <Link
      to="/category"
      className="mb-12 block overflow-hidden rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
    >
      <img
        src={heroBanner}
        alt="Sound Pro A56 Headset. Shop now."
        className="h-56 w-full object-cover object-center sm:h-72 md:h-80 lg:h-150"
      />
    </Link>
  );
}