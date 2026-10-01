import { Controller, Get, Post } from "@nestjs/common";
import { GroupService } from "./group.service.ts";


@Controller('/group')
export class GroupController {
  constructor(private groupService: GroupService) {}

  
}
