"use client";
import { createContext, useContext } from "react";

/** Catalogue, account, wishlist and cart for every storefront component. Provided by the Navbar. */
export const Shop = createContext(null);
export const useShop = () => useContext(Shop);
