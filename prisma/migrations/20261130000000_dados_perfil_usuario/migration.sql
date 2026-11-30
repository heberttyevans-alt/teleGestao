-- AlterTable
ALTER TABLE `Usuario`
    ADD COLUMN `disponibilidade` ENUM('DISPONIVEL', 'EM_ATENDIMENTO', 'PAUSA') NOT NULL DEFAULT 'DISPONIVEL',
    ADD COLUMN `notificacoes` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `matricula` VARCHAR(30) NULL,
    ADD COLUMN `telefone` VARCHAR(20) NULL,
    ADD COLUMN `polo` VARCHAR(100) NULL,
    ADD COLUMN `veiculo` VARCHAR(100) NULL,
    ADD COLUMN `fotoPerfil` LONGBLOB NULL,
    ADD COLUMN `fotoPerfilMimeType` VARCHAR(50) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `Usuario_matricula_key` ON `Usuario`(`matricula`);
