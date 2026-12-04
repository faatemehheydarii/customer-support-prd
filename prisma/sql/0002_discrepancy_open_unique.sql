-- One open discrepancy per variant and type (DEC-65). Not expressible in Prisma schema.
CREATE UNIQUE INDEX "discrepancy_open_variant_type_key" ON "discrepancy"("variant_id", "type") WHERE "status" = 'open';
