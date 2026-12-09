import { Router, type IRouter } from "express";
import healthRouter from "./health";
import bookmarksRouter from "./bookmarks";
import historyRouter from "./history";
import proxyRouter from "./proxy";
import audioRouter from "./audio";

const router: IRouter = Router();

router.use(healthRouter);
router.use(bookmarksRouter);
router.use(historyRouter);
router.use(proxyRouter);
router.use(audioRouter);

export default router;
