import { catalogue } from "../../lib/catalogue";
import Store from "../store";
export default async function Page() {
  return <Store data={await catalogue()} mode="Wishlist" />;
}
