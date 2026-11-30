import { Header } from "../Components/Navigation-Headers/Nav-Header";
import { BottomNav } from "../Components/Navigation-Headers/Bottom-Nav";
import { CategoryContent } from "../Components/Category-Context";
import { useCart } from "../context/CartContext";

export function Category() {
  const { itemCount, resetCart } = useCart();
  const isLoggedIn = !!localStorage.getItem("token");

  const onLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    resetCart();
  };

  return (
    <>
      <Header />
      <CategoryContent />
      <BottomNav isLoggedIn={isLoggedIn} itemCount={itemCount} onLogout={onLogout} />
    </>
  );
}
