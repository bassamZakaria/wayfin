import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import type { TravelPackageRecord } from "@wayfin/types";
import { PackagesRepository } from "../../../data-service/repositories/packages.repository";

const NOT_FOUND = "Not found";

@Injectable()
export class AdminPackagesService {
  constructor(@Inject(PackagesRepository) private readonly packages: PackagesRepository) {}

  list(): Promise<TravelPackageRecord[]> { return this.packages.list(); }

  async get(id: string): Promise<TravelPackageRecord> {
    const record = await this.packages.get(id);
    if (!record) throw new NotFoundException(NOT_FOUND);
    return record;
  }

  upsert(id: string, record: TravelPackageRecord): Promise<TravelPackageRecord> {
    if (record.id !== id) throw new BadRequestException("Package id does not match the URL");
    return this.packages.save(record);
  }

  async remove(id: string): Promise<void> {
    if (!(await this.packages.delete(id))) throw new NotFoundException(NOT_FOUND);
  }
}
