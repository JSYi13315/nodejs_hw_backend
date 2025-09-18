import express from "express";
import cors from "cors";

import type { Request, Response, NextFunction } from "express";
import "dotenv/config";

import router from "./routes/index.js";

const app = express();

app.use(express.static("public"));

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use(
  cors({
    origin: function (origin: string | undefined, callback) {
      // console.log({ origin });

      if (!origin) {
        callback(null, true); // 沒有 origin 檔頭時
        return;
      }
      callback(null, true); // 所有都允許
    },
    credentials: true,
  })
);

app.get("/", (req: Request, res: Response) => {
  res.send("Express");
});

app.use("/api", router);

const port = parseInt(process.env.PORT || "3002");

app.listen(port, () => {
  console.log(`Express + TS 啟動 http://localhost:${port}`);
});
