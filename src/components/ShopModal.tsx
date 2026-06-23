import { useState } from "react";
import { SHOP_ITEMS } from "../game/items";
import { PET_ITEMS } from "../game/pets";
import { SEASONAL_ITEMS, isSeasonalActive } from "../game/seasonalContent";
import type { GameAction, GameState, ShopCategory } from "../game/state";

interface Props {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
}

const CATEGORIES: ShopCategory[] = [
  "Food & Drink",
  "Tools & Supplies",
  "Weapons",
  "Magic & Fantasy",
  "Vehicles & Property",
  "Wellness",
  "Decoration",
  "Pets",
];

const CATEGORY_EMOJI: Record<ShopCategory, string> = {
  "Food & Drink": "🍔",
  "Tools & Supplies": "🧰",
  "Weapons": "⚔️",
  "Magic & Fantasy": "🔮",
  "Vehicles & Property": "🚗",
  "Wellness": "💆",
  "Decoration": "🪴",
  "Pets": "🐾",
};

export default function ShopModal({ state, dispatch }: Props) {
  const [activeCategory, setActiveCategory] = useState<ShopCategory>("Food & Drink");

  const { wallet } = state;

  const activeSeasonalItems = SEASONAL_ITEMS.filter(
    (si) => si.category === activeCategory && isSeasonalActive(si)
  );

  const items =
    activeCategory === "Pets"
      ? PET_ITEMS
      : [
          ...SHOP_ITEMS.filter((i) => i.category === activeCategory),
          ...activeSeasonalItems,
        ];

  function handleBuy(itemId: string) {
    const item =
      activeCategory === "Pets"
        ? PET_ITEMS.find((p) => p.id === itemId)
        : ([...SHOP_ITEMS, ...activeSeasonalItems] as typeof SHOP_ITEMS).find((i) => i.id === itemId);
    if (!item) return;
    dispatch({ type: "BUY_ITEM", item });
  }

  function isOwned(itemId: string) {
    return state.inventory.some((e) => e.itemId === itemId);
  }

  function handleSetCompanion(companionId: string | null) {
    dispatch({ type: "SET_ACTIVE_COMPANION", companionId });
  }

  function canAfford(price: number, currency: "dollars" | "gold") {
    return wallet[currency] >= price;
  }

  return (
    <div className="modal-overlay" onClick={() => dispatch({ type: "CLOSE_SHOP" })}>
      <div className="modal shop-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">🛒 Item Shop</h2>
          <button
            className="btn btn-icon"
            onClick={() => dispatch({ type: "CLOSE_SHOP" })}
            aria-label="Close shop"
          >
            ✕
          </button>
        </div>

        <div className="shop-wallet-bar">
          <span>💵 {wallet.dollars.toLocaleString()} dollars</span>
          <span>🪙 {wallet.gold.toLocaleString()} gold</span>
        </div>

        {/* Category tabs */}
        <div className="shop-category-tabs">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`shop-tab ${activeCategory === cat ? "shop-tab--active" : ""}`}
              onClick={() => setActiveCategory(cat)}
            >
              {CATEGORY_EMOJI[cat]} {cat}
            </button>
          ))}
        </div>

        {/* Items */}
        <div className="shop-items-grid">
          {items.length === 0 ? (
            <p className="shop-empty">No items in this category.</p>
          ) : (
            items.map((item) => {
              const affordable = canAfford(item.price, item.currency);
              const owned = isOwned(item.id);
              const isSeasonal = "isSeasonal" in item && (item as { isSeasonal?: boolean }).isSeasonal === true;

              if (activeCategory === "Pets") {
                const petItem = PET_ITEMS.find((p) => p.id === item.id);
                const isActive = petItem && state.activeCompanionId === petItem.companionId;
                return (
                  <div
                    key={item.id}
                    className={`shop-item ${!affordable && !owned ? "shop-item--unaffordable" : ""}`}
                  >
                    <div className="shop-item-emoji">{item.emoji}</div>
                    <div className="shop-item-info">
                      <div className="shop-item-name">{item.name}</div>
                      <div className="shop-item-desc">{item.desc}</div>
                      <div className="shop-item-price">
                        {item.currency === "dollars"
                          ? `$${item.price.toLocaleString()}`
                          : `${item.price.toLocaleString()} gold`}
                      </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6, flexShrink: 0 }}>
                      {!owned ? (
                        <button
                          className="btn btn-buy"
                          onClick={() => handleBuy(item.id)}
                          disabled={!affordable}
                        >
                          {affordable ? "Buy" : "Can't afford"}
                        </button>
                      ) : petItem ? (
                        <button
                          className="btn btn-sm"
                          style={isActive ? { background: "#1e4d2a", borderColor: "#2d7040", color: "#7fd89a" } : {}}
                          onClick={() => handleSetCompanion(isActive ? null : petItem.companionId)}
                        >
                          {isActive ? "Active" : "Set Companion"}
                        </button>
                      ) : (
                        <span className="job-shop-item-current">Owned</span>
                      )}
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={item.id}
                  className={`shop-item ${!affordable ? "shop-item--unaffordable" : ""}`}
                >
                  <div className="shop-item-emoji">{item.emoji}</div>
                  <div className="shop-item-info">
                    <div className="shop-item-name">
                      {isSeasonal && <span className="seasonal-badge">Limited</span>}
                      {item.name}
                    </div>
                    <div className="shop-item-desc">{item.desc}</div>
                    <div className="shop-item-price">
                      {item.currency === "dollars"
                        ? `$${item.price.toLocaleString()}`
                        : `${item.price.toLocaleString()} gold`}
                    </div>
                  </div>
                  <button
                    className="btn btn-buy"
                    onClick={() => handleBuy(item.id)}
                    disabled={!affordable}
                  >
                    {affordable ? "Buy" : "Can't afford"}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
