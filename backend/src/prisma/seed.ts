import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Clear existing data (in correct order to respect foreign keys)
  await prisma.treatment.deleteMany();
  await prisma.visit.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();

  // Create users
  const hashedPassword = await bcrypt.hash('password123', 12);

  // Create doctors
  const doctor1 = await prisma.user.create({
    data: {
      email: 'dr.smith@hospital.com',
      hashedPassword,
      fullName: 'Dr. John Smith',
      role: 'DOCTOR'
    }
  });

  const doctor2 = await prisma.user.create({
    data: {
      email: 'dr.johnson@hospital.com',
      hashedPassword,
      fullName: 'Dr. Sarah Johnson',
      role: 'DOCTOR'
    }
  });

  console.log('👨‍⚕️ Created doctors:', [doctor1.fullName, doctor2.fullName]);

  // Create patients
  const patient1 = await prisma.user.create({
    data: {
      email: 'alice.wilson@email.com',
      hashedPassword,
      fullName: 'Alice Wilson',
      role: 'PATIENT'
    }
  });

  const patient2 = await prisma.user.create({
    data: {
      email: 'bob.brown@email.com',
      hashedPassword,
      fullName: 'Bob Brown',
      role: 'PATIENT'
    }
  });

  const patient3 = await prisma.user.create({
    data: {
      email: 'carol.davis@email.com',
      hashedPassword,
      fullName: 'Carol Davis',
      role: 'PATIENT'
    }
  });

  console.log('👤 Created patients:', [patient1.fullName, patient2.fullName, patient3.fullName]);

  // Create finance user
  const financeUser = await prisma.user.create({
    data: {
      email: 'finance@hospital.com',
      hashedPassword,
      fullName: 'Finance Manager',
      role: 'FINANCE'
    }
  });

  console.log('💰 Created finance user:', financeUser.fullName);

  // Create sample visits
  const now = new Date();
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const twoDaysFromNow = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);

  // Completed visit with treatments
  const completedVisit = await prisma.visit.create({
    data: {
      patientId: patient1.id,
      doctorId: doctor1.id,
      status: 'COMPLETED',
      scheduledAt: yesterday,
      startedAt: new Date(yesterday.getTime() + 30 * 60 * 1000), // 30 minutes later
      endedAt: new Date(yesterday.getTime() + 90 * 60 * 1000), // 1.5 hours later
      totalAmount: 0 // Will be updated after treatments
    }
  });

  // Add treatments to completed visit
  await prisma.treatment.create({
    data: {
      visitId: completedVisit.id,
      name: 'General Consultation',
      quantity: 1,
      unitPrice: 150.00,
      lineTotal: 150.00
    }
  });

  await prisma.treatment.create({
    data: {
      visitId: completedVisit.id,
      name: 'Blood Test',
      quantity: 2,
      unitPrice: 45.00,
      lineTotal: 90.00
    }
  });

  // Update visit total
  await prisma.visit.update({
    where: { id: completedVisit.id },
    data: { totalAmount: 240.00 }
  });

  // In-progress visit (Dr. Johnson)
  const inProgressVisit = await prisma.visit.create({
    data: {
      patientId: patient2.id,
      doctorId: doctor2.id,
      status: 'IN_PROGRESS',
      scheduledAt: new Date(now.getTime() - 2 * 60 * 60 * 1000), // 2 hours ago
      startedAt: new Date(now.getTime() - 60 * 60 * 1000), // 1 hour ago
      totalAmount: 0
    }
  });

  // Add treatment to in-progress visit
  await prisma.treatment.create({
    data: {
      visitId: inProgressVisit.id,
      name: 'Physical Examination',
      quantity: 1,
      unitPrice: 120.00,
      lineTotal: 120.00
    }
  });

  // Update visit total
  await prisma.visit.update({
    where: { id: inProgressVisit.id },
    data: { totalAmount: 120.00 }
  });

  // Scheduled visits
  await prisma.visit.create({
    data: {
      patientId: patient1.id,
      doctorId: doctor1.id,
      status: 'SCHEDULED',
      scheduledAt: tomorrow,
      totalAmount: 0
    }
  });

  await prisma.visit.create({
    data: {
      patientId: patient3.id,
      doctorId: doctor2.id,
      status: 'SCHEDULED',
      scheduledAt: twoDaysFromNow,
      totalAmount: 0
    }
  });

  // Cancelled visit
  await prisma.visit.create({
    data: {
      patientId: patient3.id,
      doctorId: doctor1.id,
      status: 'CANCELLED',
      scheduledAt: twoDaysAgo,
      totalAmount: 0
    }
  });

  console.log('📅 Created sample visits:');
  console.log(`  - Completed visit: ${patient1.fullName} → ${doctor1.fullName} ($240.00)`);
  console.log(`  - In-progress visit: ${patient2.fullName} → ${doctor2.fullName} ($120.00)`);
  console.log(`  - Scheduled visit: ${patient1.fullName} → ${doctor1.fullName}`);
  console.log(`  - Scheduled visit: ${patient3.fullName} → ${doctor2.fullName}`);
  console.log(`  - Cancelled visit: ${patient3.fullName} → ${doctor1.fullName}`);

  console.log('🎉 Database seeded successfully!');
  console.log('\n📋 Test credentials:');
  console.log('Doctors:');
  console.log('  - dr.smith@hospital.com / password123');
  console.log('  - dr.johnson@hospital.com / password123');
  console.log('\nPatients:');
  console.log('  - alice.wilson@email.com / password123');
  console.log('  - bob.brown@email.com / password123');
  console.log('  - carol.davis@email.com / password123');
  console.log('\nFinance:');
  console.log('  - finance@hospital.com / password123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });