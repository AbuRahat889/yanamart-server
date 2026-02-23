import { Request, Response } from "express";
import catchAsync from "../../helpers/catchAsync";
import sendResponse from "../../helpers/sendResponse";
import httpStatus from "http-status";
import { OverviewServices } from "./overview.service";

const getOverview = catchAsync(async (req: Request, res: Response) => {
  const result = await OverviewServices.getOverview(req.query);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Overview fetched successfully",
    data: result,
  });
});
const getTotalEarning = catchAsync(async (req: Request, res: Response) => {
  const result = await OverviewServices.getTotalEarning(req.query);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Total earning fetched successfully",
    data: result,
  });
});

export const OverviewControllers = {
  getOverview,
  getTotalEarning,
};
