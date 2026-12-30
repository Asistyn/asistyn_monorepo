import { Body, Controller, Get, HttpCode, Inject, Param, ParseUUIDPipe, Post, Put } from "@nestjs/common";
import { z } from "zod";
import { interviewSchema } from "@asistyn/core";
import { Me, Roles, parse, type Account } from "../../platform/http/request.js";
import { WorkspaceService } from "./workspace.service.js";

const text = (max: number) => z.string().trim().min(1, "This cannot be empty.").max(max);

@Controller("api")
export class WorkspaceController {
  constructor(@Inject(WorkspaceService) private readonly work: WorkspaceService) {}
  @Get("workspace") overview(@Me() me: Account) { return this.work.overview(me); }
  @Roles("owner", "admin") @Put("workspace/interview") interview(@Me() me: Account, @Body() body: unknown) { return this.work.saveInterview(me, parse(interviewSchema, body)); }
  @Roles("owner", "admin") @Put("workspace/summary") summary(@Me() me: Account, @Body() body: unknown) { return this.work.confirm(me, parse(z.object({ summary: text(6000) }), body).summary); }
  @Roles("owner", "admin") @Put("workspace/team") team(@Me() me: Account, @Body() body: unknown) { return this.work.setActive(me, parse(z.object({ active: z.array(z.string().max(60)).max(60) }), body).active); }
  @Roles("owner", "admin", "manager", "member") @Post("agents/:id/run") run(@Me() me: Account, @Param("id") id: string, @Body() body: unknown) { return this.work.run(me, id, parse(z.object({ task: text(4000) }), body).task); }
  @Get("requests") requests(@Me() me: Account) { return this.work.requests(me); }
  @Roles("owner", "admin", "manager") @HttpCode(200) @Post("requests/:id/decision") decide(@Me() me: Account, @Param("id", ParseUUIDPipe) id: string, @Body() body: unknown) {
    return this.work.decide(me, id, parse(z.object({ decision: z.enum(["approve", "reject"]), text: text(20_000).optional(), note: z.string().trim().max(1000).default("") }), body));
  }
  @Roles("owner", "admin") @Get("history") history(@Me() me: Account) { return this.work.history(me); }
}
