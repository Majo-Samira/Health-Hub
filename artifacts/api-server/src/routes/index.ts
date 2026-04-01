import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import doctorsRouter from "./doctors";
import patientsRouter from "./patients";
import appointmentsRouter from "./appointments";
import prescriptionsRouter from "./prescriptions";
import billsRouter from "./bills";
import dashboardRouter from "./dashboard";
import reportsRouter from "./reports";
import contactRouter from "./contact";
import specializationsRouter from "./specializations";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/users", usersRouter);
router.use("/doctors", doctorsRouter);
router.use("/patients", patientsRouter);
router.use("/appointments", appointmentsRouter);
router.use("/prescriptions", prescriptionsRouter);
router.use("/bills", billsRouter);
router.use("/dashboard", dashboardRouter);
router.use("/reports", reportsRouter);
router.use("/contact", contactRouter);
router.use("/specializations", specializationsRouter);

export default router;
