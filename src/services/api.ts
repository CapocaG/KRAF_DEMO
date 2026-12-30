import axios from "axios";
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
});
export const pricing = {
  currency: "PEN",
  calculate: (_area: number): number | null => {
    void _area;
    return null;
  },
};
