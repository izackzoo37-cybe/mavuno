import SEO from "../components/SEO";
import RecipesSection from "../components/RecipesSection";
import { recipes } from "../data/recipes";

export default function Recipes() {
  return (
    <>
      <SEO
        title="Ugali Recipes with Mavuno Maize Flour"
        description="Six easy Kenyan ugali recipes made with Mavuno Maize Flour: ugali with fish, beef stew, chicken, sukuma wiki (kales), eggs and omena."
        path="/recipes"
        image={recipes[0].image}
      />
      <RecipesSection showBreadcrumbs />
    </>
  );
}
