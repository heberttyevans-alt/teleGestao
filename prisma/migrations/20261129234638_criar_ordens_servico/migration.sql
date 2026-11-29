-- CreateTable
CREATE TABLE `ordens_servico` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `numero` VARCHAR(30) NOT NULL,
    `descricao` VARCHAR(191) NOT NULL,
    `observacoes` TEXT NULL,
    `enderecoAtendimento` VARCHAR(191) NOT NULL,
    `dataAgendada` DATE NOT NULL,
    `horarioAgendado` VARCHAR(5) NULL,
    `status` ENUM('ABERTO', 'ANDAMENTO', 'ENCERRADO') NOT NULL DEFAULT 'ABERTO',
    `clienteId` INTEGER NOT NULL,
    `tecnicoId` INTEGER NULL,
    `criadoEm` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `vinculadoEm` DATETIME(3) NULL,
    `concluidaEm` DATETIME(3) NULL,
    `atualizadoEm` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ordens_servico_numero_key`(`numero`),
    INDEX `ordens_servico_status_idx`(`status`),
    INDEX `ordens_servico_clienteId_idx`(`clienteId`),
    INDEX `ordens_servico_tecnicoId_idx`(`tecnicoId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `ordens_servico` ADD CONSTRAINT `ordens_servico_clienteId_fkey` FOREIGN KEY (`clienteId`) REFERENCES `Cliente`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ordens_servico` ADD CONSTRAINT `ordens_servico_tecnicoId_fkey` FOREIGN KEY (`tecnicoId`) REFERENCES `Usuario`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
