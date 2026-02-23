import express from "express";
import { AuthRouters } from "../modules/auth/auth.routes";
import { UserRouters } from "../modules/user/user.routes";
import { CategoryRouters } from "../modules/category/category.routes";
import { ProductRouters } from "../modules/product/product.routes";
import { OrderRouters } from "../modules/order/order.routes";
import { OverviewRouters } from "../modules/dashboardOerview/overview.routes";

const router = express.Router();

const moduleRoutes = [
  {
    path: "/auth",
    route: AuthRouters,
  },
  {
    path: "/users",
    route: UserRouters,
  },
  {
    path: "/category",
    route: CategoryRouters,
  },
  {
    path: "/products",
    route: ProductRouters,
  },
  {
    path: "/orders",
    route: OrderRouters,
  },
  {
    path: "/dashboard",
    route: OverviewRouters,
  },
];

moduleRoutes.forEach((route) => router.use(route.path, route.route));

export default router;
