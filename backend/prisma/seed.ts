import { PrismaClient, UserRole, VisitStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Clear existing data
  await prisma.treatment.deleteMany();
  await prisma.visit.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();

  console.log('🗑️  Cleared existing data');

  const hashedPassword = await bcrypt.hash('password123', 12);

  // Create Doctors
  const doctors = await Promise.all([
    prisma.user.create({
      data: {
        email: 'ahmed.hassan@hospital.com',
        hashedPassword,
        fullName: 'د. أحمد حسن',
        role: UserRole.DOCTOR,
      },
    }),
    prisma.user.create({
      data: {
        email: 'fatima.ali@hospital.com',
        hashedPassword,
        fullName: 'د. فاطمة علي',
        role: UserRole.DOCTOR,
      },
    }),
    prisma.user.create({
      data: {
        email: 'omar.salem@hospital.com',
        hashedPassword,
        fullName: 'د. عمر سالم',
        role: UserRole.DOCTOR,
      },
    }),
    prisma.user.create({
      data: {
        email: 'sara.mahmoud@hospital.com',
        hashedPassword,
        fullName: 'د. سارة محمود',
        role: UserRole.DOCTOR,
      },
    }),
  ]);

  console.log(`👨‍⚕️ Created ${doctors.length} doctors`);

  // Create Patients
  const patients = await Promise.all([
    prisma.user.create({
      data: {
        email: 'khalid.mohammed@email.com',
        hashedPassword,
        fullName: 'خالد محمد',
        role: UserRole.PATIENT,
      },
    }),
    prisma.user.create({
      data: {
        email: 'aisha.ahmad@email.com',
        hashedPassword,
        fullName: 'عائشة أحمد',
        role: UserRole.PATIENT,
      },
    }),
    prisma.user.create({
      data: {
        email: 'youssef.ibrahim@email.com',
        hashedPassword,
        fullName: 'يوسف إبراهيم',
        role: UserRole.PATIENT,
      },
    }),
    prisma.user.create({
      data: {
        email: 'maryam.nasser@email.com',
        hashedPassword,
        fullName: 'مريم ناصر',
        role: UserRole.PATIENT,
      },
    }),
    prisma.user.create({
      data: {
        email: 'abdullah.khaled@email.com',
        hashedPassword,
        fullName: 'عبدالله خالد',
        role: UserRole.PATIENT,
      },
    }),
    prisma.user.create({
      data: {
        email: 'nadia.rashid@email.com',
        hashedPassword,
        fullName: 'نادية راشد',
        role: UserRole.PATIENT,
      },
    }),
    prisma.user.create({
      data: {
        email: 'hassan.abdullah@email.com',
        hashedPassword,
        fullName: 'حسن عبدالله',
        role: UserRole.PATIENT,
      },
    }),
    prisma.user.create({
      data: {
        email: 'zahra.omar@email.com',
        hashedPassword,
        fullName: 'زهراء عمر',
        role: UserRole.PATIENT,
      },
    }),
  ]);

  console.log(`👥 Created ${patients.length} patients`);

  // Create Finance Users
  const financeUsers = await Promise.all([
    prisma.user.create({
      data: {
        email: 'finance@hospital.com',
        hashedPassword,
        fullName: 'إدارة المالية',
        role: UserRole.FINANCE,
      },
    }),
    prisma.user.create({
      data: {
        email: 'layla.hassan@finance.com',
        hashedPassword,
        fullName: 'ليلى حسان',
        role: UserRole.FINANCE,
      },
    }),
  ]);

  console.log(`💰 Created ${financeUsers.length} finance users`);

  // Create some completed visits with treatments
  const completedVisits = [];
  
  // Visit 1: خالد محمد with د. أحمد حسن
  const visit1 = await prisma.visit.create({
    data: {
      patientId: patients[0].id,
      doctorId: doctors[0].id,
      scheduledAt: new Date('2024-08-15T09:00:00Z'),
      status: VisitStatus.COMPLETED,
      startedAt: new Date('2024-08-15T09:05:00Z'),
      endedAt: new Date('2024-08-15T09:45:00Z'),
    },
  });

  await Promise.all([
    prisma.treatment.create({
      data: {
        visitId: visit1.id,
        name: 'فحص إكلينيكي شامل',
        quantity: 1,
        unitPrice: 200.00,
        lineTotal: 200.00,
      },
    }),
    prisma.treatment.create({
      data: {
        visitId: visit1.id,
        name: 'تحليل دم شامل',
        quantity: 1,
        unitPrice: 150.00,
        lineTotal: 150.00,
      },
    }),
  ]);
  
  // Update visit1 total
  await prisma.visit.update({
    where: { id: visit1.id },
    data: { totalAmount: 350.00 }
  });

  // Visit 2: عائشة أحمد with د. فاطمة علي
  const visit2 = await prisma.visit.create({
    data: {
      patientId: patients[1].id,
      doctorId: doctors[1].id,
      scheduledAt: new Date('2024-08-16T10:30:00Z'),
      status: VisitStatus.COMPLETED,
      startedAt: new Date('2024-08-16T10:35:00Z'),
      endedAt: new Date('2024-08-16T11:00:00Z'),
    },
  });

  await Promise.all([
    prisma.treatment.create({
      data: {
        visitId: visit2.id,
        name: 'قياس ضغط الدم',
        quantity: 1,
        unitPrice: 100.00,
        lineTotal: 100.00,
      },
    }),
    prisma.treatment.create({
      data: {
        visitId: visit2.id,
        name: 'استشارة طبية',
        quantity: 1,
        unitPrice: 250.00,
        lineTotal: 250.00,
      },
    }),
    prisma.treatment.create({
      data: {
        visitId: visit2.id,
        name: 'وصفة طبية',
        quantity: 1,
        unitPrice: 80.00,
        lineTotal: 80.00,
      },
    }),
  ]);
  
  // Update visit2 total
  await prisma.visit.update({
    where: { id: visit2.id },
    data: { totalAmount: 430.00 }
  });

  // Visit 3: يوسف إبراهيم with د. عمر سالم
  const visit3 = await prisma.visit.create({
    data: {
      patientId: patients[2].id,
      doctorId: doctors[2].id,
      scheduledAt: new Date('2024-08-17T14:00:00Z'),
      status: VisitStatus.COMPLETED,
      startedAt: new Date('2024-08-17T14:10:00Z'),
      endedAt: new Date('2024-08-17T15:30:00Z'),
    },
  });

  await Promise.all([
    prisma.treatment.create({
      data: {
        visitId: visit3.id,
        name: 'أشعة سينية',
        quantity: 1,
        unitPrice: 300.00,
        lineTotal: 300.00,
      },
    }),
    prisma.treatment.create({
      data: {
        visitId: visit3.id,
        name: 'وضع جبيرة',
        quantity: 1,
        unitPrice: 400.00,
        lineTotal: 400.00,
      },
    }),
    prisma.treatment.create({
      data: {
        visitId: visit3.id,
        name: 'مسكنات ألم',
        quantity: 1,
        unitPrice: 120.00,
        lineTotal: 120.00,
      },
    }),
  ]);
  
  // Update visit3 total
  await prisma.visit.update({
    where: { id: visit3.id },
    data: { totalAmount: 820.00 }
  });

  // Visit 4: مريم ناصر with د. سارة محمود
  const visit4 = await prisma.visit.create({
    data: {
      patientId: patients[3].id,
      doctorId: doctors[3].id,
      scheduledAt: new Date('2024-08-18T11:15:00Z'),
      status: VisitStatus.COMPLETED,
      startedAt: new Date('2024-08-18T11:20:00Z'),
      endedAt: new Date('2024-08-18T12:00:00Z'),
    },
  });

  await Promise.all([
    prisma.treatment.create({
      data: {
        visitId: visit4.id,
        name: 'فحص بالموجات فوق الصوتية',
        quantity: 1,
        unitPrice: 350.00,
        lineTotal: 350.00,
      },
    }),
    prisma.treatment.create({
      data: {
        visitId: visit4.id,
        name: 'فيتامينات الحمل',
        quantity: 1,
        unitPrice: 150.00,
        lineTotal: 150.00,
      },
    }),
  ]);
  
  // Update visit4 total
  await prisma.visit.update({
    where: { id: visit4.id },
    data: { totalAmount: 500.00 }
  });

  // Create some scheduled visits (future appointments)
  const scheduledVisits = [];
  
  // Visit 5: عبدالله خالد with د. أحمد حسن (tomorrow)
  const visit5 = await prisma.visit.create({
    data: {
      patientId: patients[4].id,
      doctorId: doctors[0].id,
      scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
      status: VisitStatus.SCHEDULED,
    },
  });

  // Visit 6: نادية راشد with د. فاطمة علي (day after tomorrow)
  const visit6 = await prisma.visit.create({
    data: {
      patientId: patients[5].id,
      doctorId: doctors[1].id,
      scheduledAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // Day after tomorrow
      status: VisitStatus.SCHEDULED,
    },
  });

  // Visit 7: حسن عبدالله with د. عمر سالم (3 days from now)
  const visit7 = await prisma.visit.create({
    data: {
      patientId: patients[6].id,
      doctorId: doctors[2].id,
      scheduledAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      status: VisitStatus.SCHEDULED,
    },
  });

  // Visit 8: زهراء عمر with د. سارة محمود (1 week from now)
  const visit8 = await prisma.visit.create({
    data: {
      patientId: patients[7].id,
      doctorId: doctors[3].id,
      scheduledAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      status: VisitStatus.SCHEDULED,
    },
  });

  // Create one in-progress visit
  const inProgressVisit = await prisma.visit.create({
    data: {
      patientId: patients[0].id, // خالد محمد
      doctorId: doctors[1].id, // د. فاطمة علي
      scheduledAt: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
      status: VisitStatus.IN_PROGRESS,
      startedAt: new Date(Date.now() - 15 * 60 * 1000), // Started 15 minutes ago
    },
  });

  // Add some treatments to the in-progress visit
  await Promise.all([
    prisma.treatment.create({
      data: {
        visitId: inProgressVisit.id,
        name: 'تخطيط قلب',
        quantity: 1,
        unitPrice: 200.00,
        lineTotal: 200.00,
      },
    }),
    prisma.treatment.create({
      data: {
        visitId: inProgressVisit.id,
        name: 'فحص إكلينيكي عاجل',
        quantity: 1,
        unitPrice: 300.00,
        lineTotal: 300.00,
      },
    }),
  ]);
  
  // Update in-progress visit total
  await prisma.visit.update({
    where: { id: inProgressVisit.id },
    data: { totalAmount: 500.00 }
  });

  console.log('✅ Created visits with treatments:');
  console.log(`   - ${4} completed visits`);
  console.log(`   - ${4} scheduled visits`);
  console.log(`   - ${1} in-progress visit`);

  // Summary
  const totalUsers = doctors.length + patients.length + financeUsers.length;
  const totalVisits = await prisma.visit.count();
  const totalTreatments = await prisma.treatment.count();

  console.log('\n🎉 Database seeding completed successfully!');
  console.log(`📊 Summary:`);
  console.log(`   - Total users: ${totalUsers}`);
  console.log(`   - Total visits: ${totalVisits}`);
  console.log(`   - Total treatments: ${totalTreatments}`);
  
  console.log('\n👥 Login credentials (password: password123):');
  console.log('\n👨‍⚕️ Doctors:');
  doctors.forEach(doctor => {
    console.log(`   - ${doctor.email} (${doctor.fullName})`);
  });
  
  console.log('\n🏥 Patients:');
  patients.forEach(patient => {
    console.log(`   - ${patient.email} (${patient.fullName})`);
  });
  
  console.log('\n💰 Finance:');
  financeUsers.forEach(user => {
    console.log(`   - ${user.email} (${user.fullName})`);
  });
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });