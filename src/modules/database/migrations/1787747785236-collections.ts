import { MigrationInterface, QueryRunner } from "typeorm";

export class Collections1787747785236 implements MigrationInterface {
    name = 'Collections1787747785236'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "user" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP WITH TIME ZONE, "email" character varying NOT NULL, "name" character varying NOT NULL, "password" character varying, "avatar" character varying, CONSTRAINT "UQ_e12875dfb3b1d92d7d7c5377e22" UNIQUE ("email"), CONSTRAINT "PK_cace4a159ff9f2512dd42373760" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "role" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP WITH TIME ZONE, "name" character varying(50) NOT NULL, CONSTRAINT "UQ_ae4578dcaed5adff96595e61660" UNIQUE ("name"), CONSTRAINT "PK_b36bcfe02fc8de3c57a8b2391c2" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."collection_status_enum" AS ENUM('draft', 'active', 'archived')`);
        await queryRunner.query(`CREATE TABLE "collection" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP WITH TIME ZONE, "name" character varying(150) NOT NULL, "slug" character varying(180) NOT NULL, "description" text, "status" "public"."collection_status_enum" NOT NULL DEFAULT 'draft', "createdById" uuid NOT NULL, CONSTRAINT "UQ_75a6fd6eedd7fa7378de400b0aa" UNIQUE ("slug"), CONSTRAINT "PK_ad3f485bbc99d875491f44d7c85" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "collection_version" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP WITH TIME ZONE, "collectionId" uuid NOT NULL, "version" integer NOT NULL, "schema" jsonb NOT NULL, "publishedAt" TIMESTAMP WITH TIME ZONE, CONSTRAINT "UQ_e5e025b9fa5f0b8e3c9a4f3d32e" UNIQUE ("collectionId", "version"), CONSTRAINT "PK_76c769e96c091b478e3c338a0ac" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_f2072accc2196ed275a3d5b659" ON "collection_version" ("collectionId") `);
        await queryRunner.query(`CREATE TABLE "submission" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP WITH TIME ZONE, "collectionId" uuid NOT NULL, "collectionVersionId" uuid NOT NULL, "agentId" uuid NOT NULL, "responses" jsonb NOT NULL, "clientCreatedAt" TIMESTAMP WITH TIME ZONE NOT NULL, "receivedAt" TIMESTAMP WITH TIME ZONE NOT NULL, "deviceId" character varying(255) NOT NULL, CONSTRAINT "PK_7faa571d0e4a7076e85890c9bd0" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_a55202fd9e343cd5c1cc7b4240" ON "submission" ("collectionId") `);
        await queryRunner.query(`CREATE INDEX "IDX_5ae70175c719308fdd6bf945fd" ON "submission" ("collectionVersionId") `);
        await queryRunner.query(`CREATE INDEX "IDX_d9dd28009058f3993a9c22c681" ON "submission" ("agentId") `);
        await queryRunner.query(`CREATE INDEX "IDX_821ec53cf79899826e90ba6db5" ON "submission" ("deviceId") `);
        await queryRunner.query(`CREATE TABLE "user_roles" ("userId" uuid NOT NULL, "roleId" uuid NOT NULL, CONSTRAINT "PK_88481b0c4ed9ada47e9fdd67475" PRIMARY KEY ("userId", "roleId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_472b25323af01488f1f66a06b6" ON "user_roles" ("userId") `);
        await queryRunner.query(`CREATE INDEX "IDX_86033897c009fcca8b6505d6be" ON "user_roles" ("roleId") `);
        await queryRunner.query(`ALTER TABLE "collection" ADD CONSTRAINT "FK_3af555b7112d96da1148f84a698" FOREIGN KEY ("createdById") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "collection_version" ADD CONSTRAINT "FK_f2072accc2196ed275a3d5b6596" FOREIGN KEY ("collectionId") REFERENCES "collection"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "submission" ADD CONSTRAINT "FK_a55202fd9e343cd5c1cc7b4240e" FOREIGN KEY ("collectionId") REFERENCES "collection"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "submission" ADD CONSTRAINT "FK_5ae70175c719308fdd6bf945fd6" FOREIGN KEY ("collectionVersionId") REFERENCES "collection_version"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "submission" ADD CONSTRAINT "FK_d9dd28009058f3993a9c22c6814" FOREIGN KEY ("agentId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user_roles" ADD CONSTRAINT "FK_472b25323af01488f1f66a06b67" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "user_roles" ADD CONSTRAINT "FK_86033897c009fcca8b6505d6be2" FOREIGN KEY ("roleId") REFERENCES "role"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_roles" DROP CONSTRAINT "FK_86033897c009fcca8b6505d6be2"`);
        await queryRunner.query(`ALTER TABLE "user_roles" DROP CONSTRAINT "FK_472b25323af01488f1f66a06b67"`);
        await queryRunner.query(`ALTER TABLE "submission" DROP CONSTRAINT "FK_d9dd28009058f3993a9c22c6814"`);
        await queryRunner.query(`ALTER TABLE "submission" DROP CONSTRAINT "FK_5ae70175c719308fdd6bf945fd6"`);
        await queryRunner.query(`ALTER TABLE "submission" DROP CONSTRAINT "FK_a55202fd9e343cd5c1cc7b4240e"`);
        await queryRunner.query(`ALTER TABLE "collection_version" DROP CONSTRAINT "FK_f2072accc2196ed275a3d5b6596"`);
        await queryRunner.query(`ALTER TABLE "collection" DROP CONSTRAINT "FK_3af555b7112d96da1148f84a698"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_86033897c009fcca8b6505d6be"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_472b25323af01488f1f66a06b6"`);
        await queryRunner.query(`DROP TABLE "user_roles"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_821ec53cf79899826e90ba6db5"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_d9dd28009058f3993a9c22c681"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_5ae70175c719308fdd6bf945fd"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_a55202fd9e343cd5c1cc7b4240"`);
        await queryRunner.query(`DROP TABLE "submission"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_f2072accc2196ed275a3d5b659"`);
        await queryRunner.query(`DROP TABLE "collection_version"`);
        await queryRunner.query(`DROP TABLE "collection"`);
        await queryRunner.query(`DROP TYPE "public"."collection_status_enum"`);
        await queryRunner.query(`DROP TABLE "role"`);
        await queryRunner.query(`DROP TABLE "user"`);
    }

}
