"use client";

import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import type { IconType } from "react-icons";
import {
  FaBell,
  FaBullseye,
  FaChevronDown,
  FaDatabase,
  FaEdit,
  FaEnvelope,
  FaEye,
  FaHandPaper,
  FaInfoCircle,
  FaPauseCircle,
  FaPrint,
  FaRegClock,
  FaTrashAlt,
  FaUndo,
  FaUserShield,
} from "react-icons/fa";
import { SITE_URL } from "@/lib/site";

/* ================================================================== */
/* ⚠️ هذا قالب مبني على قانون حماية البيانات الشخصية رقم 151 لسنة 2020      */
/* ولائحته التنفيذية. املأ كل [الأقواس] ببيانات شركتك، وعدّل ما لا ينطبق،   */
/* ثم اعرضه على محامٍ مختص قبل النشر.                                      */
/* ================================================================== */
const LAST_UPDATED = "1 ديسمبر 2026";

const CO = {
  name: "واجهة للتسويق العقاري",
  en: "Wajiha Real Estate",
  legalName: "[الاسم القانوني الكامل للشركة]",
  address: "[العنوان الكامل]، مصر",
  email: "ahmedwebsite962@gmail.com", // بريد طلبات الخصوصية
  phone: "+201063077976",
  dpo: "[اسم مسؤول حماية البيانات]",
  commercialReg: "[رقم السجل التجاري]",
};

const rights: { Icon: IconType; title: string; text: string }[] = [
  { Icon: FaInfoCircle, title: "الحق في العلم", text: "أن تعرف أي بياناتك نجمعها ولماذا ومع من نشاركها." },
  { Icon: FaEye, title: "الاطلاع والحصول على نسخة", text: "أن تطلب الاطلاع على بياناتك أو الحصول على نسخة منها." },
  { Icon: FaEdit, title: "التصحيح", text: "أن تطلب تصحيح أي بيانات غير دقيقة أو استكمال الناقص." },
  { Icon: FaTrashAlt, title: "المحو", text: "أن تطلب حذف بياناتك متى انتفى سبب الاحتفاظ بها." },
  { Icon: FaPauseCircle, title: "تقييد المعالجة", text: "أن تطلب إيقاف استخدام بياناتك مؤقتاً في حالات يحددها القانون." },
  { Icon: FaUndo, title: "سحب الموافقة", text: "أن تسحب موافقتك في أي وقت دون أن يؤثر ذلك على ما سبق." },
  { Icon: FaHandPaper, title: "الاعتراض", text: "أن تعترض على معالجة بياناتك إذا تعارضت مع حقوقك وحرياتك." },
  { Icon: FaBell, title: "الإخطار بالاختراق", text: "أن نُخطرك إذا تعرضت بياناتك لاختراق على النحو الذي يقرره القانون." },
];

/* أزرار طلبات ممارسة الحقوق (تفتح رسالة بريد جاهزة) */
const REQUESTS = [
  { label: "طلب نسخة من بياناتي", subject: "طلب الاطلاع على بياناتي الشخصية والحصول على نسخة منها" },
  { label: "تصحيح بياناتي", subject: "طلب تصحيح بياناتي الشخصية" },
  { label: "حذف بياناتي", subject: "طلب محو بياناتي الشخصية" },
  { label: "سحب موافقتي", subject: "سحب الموافقة على معالجة بياناتي الشخصية" },
  { label: "الاعتراض على المعالجة", subject: "اعتراض على معالجة بياناتي الشخصية" },
];

const mailto = (subject: string) => {
  const body = [
    `السادة ${CO.name}،`,
    "",
    `أتقدم بطلب: ${subject}، وذلك وفقاً لقانون حماية البيانات الشخصية رقم 151 لسنة 2020.`,
    "",
    "الاسم: ",
    "رقم الهاتف أو البريد المسجل لديكم: ",
    "تفاصيل الطلب: ",
    "",
    "مع الشكر.",
  ].join("\n");
  return `mailto:${CO.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

/* ------------------------------------------------------------------ */
/* أقسام السياسة                                                       */
/* ------------------------------------------------------------------ */
type Section = { id: string; title: string; body: ReactNode };

const SECTIONS: Section[] = [
  {
    id: "intro",
    title: "مقدمة ونطاق السياسة",
    body: (
      <>
        <p>
          نحن في <strong>{CO.name}</strong> نحترم خصوصيتك ونلتزم بحماية بياناتك الشخصية. توضح هذه السياسة أي بيانات نجمعها
          عنك عند استخدامك موقعنا الإلكتروني وخدماتنا، وكيف نستخدمها ومع من نشاركها، وما هي حقوقك وكيف تمارسها.
        </p>
        <p>
          تسري هذه السياسة على زوار الموقع وعلى كل من يتواصل معنا أو يطلب خدماتنا عبر الموقع أو واتساب أو الهاتف. وهي
          مبنية على قانون حماية البيانات الشخصية المصري رقم 151 لسنة 2020 ولائحته التنفيذية.
        </p>
        <p>باستخدامك الموقع فإنك تقرّ بأنك اطلعت على هذه السياسة. وحيث يتطلب القانون موافقتك، فسنطلبها منك صراحةً.</p>
      </>
    ),
  },
  {
    id: "controller",
    title: "من هو المسؤول عن بياناتك؟",
    body: (
      <>
        <p>المسؤول عن معالجة بياناتك (المتحكم) هو:</p>
        <ul>
          <li>
            <strong>الاسم القانوني:</strong> {CO.legalName} ({CO.name})
          </li>
          <li>
            <strong>السجل التجاري:</strong> {CO.commercialReg}
          </li>
          <li>
            <strong>العنوان:</strong> {CO.address}
          </li>
          <li>
            <strong>مسؤول حماية البيانات:</strong> {CO.dpo}
          </li>
          <li>
            <strong>بريد الخصوصية:</strong> <a href={`mailto:${CO.email}`}>{CO.email}</a>
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "collect",
    title: "البيانات التي نجمعها",
    body: (
      <>
        <h3>١) بيانات تقدمها لنا بنفسك</h3>
        <ul>
          <li>الاسم ورقم الهاتف والبريد الإلكتروني عند طلب استشارة أو التواصل معنا.</li>
          <li>تفضيلاتك العقارية: المنطقة، ونوع الوحدة، والميزانية، ومدة السداد المفضلة.</li>
          <li>محتوى رسائلك واستفساراتك لنا عبر الموقع أو واتساب أو الهاتف.</li>
          <li>الاسم الذي تكتبه اختيارياً في حاسبة الأقساط ليظهر في رسالة واتساب.</li>
        </ul>
        <h3>٢) بيانات تُجمع تلقائياً</h3>
        <ul>
          <li>بيانات الجهاز والمتصفح ونظام التشغيل وعنوان الإنترنت (IP) والموقع التقريبي.</li>
          <li>الصفحات التي تزورها ومدة الزيارة والروابط التي تضغط عليها.</li>
          <li>معرّفات ملفات الارتباط وما شابهها (راجع قسم ملفات الارتباط).</li>
        </ul>
        <h3>٣) حاسبة الأقساط وخريطة المشروعات</h3>
        <p>
          تتم حسابات حاسبة الأقساط داخل متصفحك، ولا نحفظ مدخلاتها على خوادمنا. تصلنا نتيجة الحسبة فقط إذا ضغطت بنفسك على
          زر إرسالها عبر واتساب. وزر الانتقال عبر GPS يفتح خرائط جوجل ولا يرسل لنا موقعك.
        </p>
        <h3>بيانات لا نجمعها عمداً</h3>
        <p>
          لا نطلب عبر الموقع بيانات حساسة (كالبيانات الصحية أو الدينية أو السياسية) ولا بيانات البطاقات البنكية أو صور
          الهوية. إذا احتجنا لأي مستند لإتمام إجراء قانوني فسنطلبه منك بشكل مباشر ومحدد.
        </p>
      </>
    ),
  },
  {
    id: "use",
    title: "كيف ولماذا نستخدم بياناتك",
    body: (
      <>
        <p>نستخدم بياناتك للأغراض التالية فقط، وبناءً على الأساس القانوني الموضح:</p>
        <div className="wj-pv-tablewrap" role="region" aria-label="جدول أغراض المعالجة" tabIndex={0}>
          <table className="wj-pv-table">
            <thead>
              <tr>
                <th scope="col">الغرض</th>
                <th scope="col">البيانات المستخدمة</th>
                <th scope="col">الأساس القانوني</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>الرد على استفسارك وتقديم الاستشارة العقارية</td>
                <td>الاسم، وسيلة التواصل، تفاصيل طلبك</td>
                <td>موافقتك واتخاذ خطوات بناءً على طلبك</td>
              </tr>
              <tr>
                <td>ترشيح مشروعات وعروض مناسبة لك</td>
                <td>تفضيلاتك وميزانيتك</td>
                <td>موافقتك الصريحة (يمكن سحبها)</td>
              </tr>
              <tr>
                <td>التنسيق مع المطوّر لإتمام الحجز</td>
                <td>الاسم، وسيلة التواصل، بيانات الطلب</td>
                <td>موافقتك وتنفيذ طلبك</td>
              </tr>
              <tr>
                <td>إرسال تحديثات وعروض تسويقية</td>
                <td>الاسم، وسيلة التواصل</td>
                <td>موافقتك (يمكن سحبها في أي وقت)</td>
              </tr>
              <tr>
                <td>تحسين الموقع وقياس أدائه</td>
                <td>بيانات الاستخدام وملفات الارتباط</td>
                <td>موافقتك على الملفات غير الضرورية</td>
              </tr>
              <tr>
                <td>حماية الموقع من الاحتيال وإساءة الاستخدام</td>
                <td>بيانات تقنية وعنوان IP</td>
                <td>مصلحة مشروعة لا تتعارض مع حقوقك</td>
              </tr>
              <tr>
                <td>الالتزام بالقوانين المنظمة لنشاط الوساطة العقارية</td>
                <td>بيانات التعاقد والتعريف عند الاقتضاء</td>
                <td>التزام قانوني</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>لا نبيع بياناتك الشخصية، ولا نستخدمها لغرض غير ما ذُكر دون الحصول على موافقتك.</p>
      </>
    ),
  },
  {
    id: "share",
    title: "مع من نشارك بياناتك",
    body: (
      <>
        <ul>
          <li>
            <strong>المطورون العقاريون:</strong> لا نرسل بياناتك لمطوّر معيّن إلا عندما تطلب منا ذلك أو توافق عليه لإتمام
            حجز أو الحصول على عرض.
          </li>
          <li>
            <strong>مزودو الخدمات:</strong> شركات تساعدنا في الاستضافة وإدارة علاقات العملاء وقياس الأداء والتواصل
            (مثل واتساب)، وهم ملزمون بحماية البيانات واستخدامها لخدمتنا فقط.
          </li>
          <li>
            <strong>الجهات الرسمية:</strong> عندما يطلبها القانون أو حكم قضائي أو جهة مختصة.
          </li>
          <li>
            <strong>نقل الملكية:</strong> في حال اندماج الشركة أو انتقال نشاطها، مع إخطارك وحماية بياناتك بنفس القدر.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "transfer",
    title: "نقل البيانات خارج مصر",
    body: (
      <>
        <p>
          قد تُعالج بعض بياناتك على خوادم أو أنظمة مزودي خدمات خارج مصر (كالاستضافة أو التحليلات). ولا ننقل بياناتك إلى
          الخارج إلا وفقاً لقانون حماية البيانات الشخصية ولائحته التنفيذية، أي عند توافر الشروط التي يقررها القانون، مثل
          ضمان مستوى حماية مماثل أو الحصول على موافقتك أو الإذن المطلوب من الجهة المختصة عند الاقتضاء.
        </p>
        <p>
          <strong>مزودو الخدمات الذين نستخدمهم حالياً:</strong> [اذكر هنا الأسماء والدول: مثال استضافة الموقع، أداة التحليلات،
          نظام إدارة العملاء].
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "ملفات تعريف الارتباط (الكوكيز)",
    body: (
      <>
        <p>ملفات الارتباط ملفات صغيرة تُخزَّن على جهازك لتحسين تجربتك. نستخدم الأنواع التالية:</p>
        <div className="wj-pv-tablewrap" role="region" aria-label="جدول ملفات الارتباط" tabIndex={0}>
          <table className="wj-pv-table">
            <thead>
              <tr>
                <th scope="col">النوع</th>
                <th scope="col">الغرض</th>
                <th scope="col">هل تتطلب موافقتك؟</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>ضرورية</td>
                <td>تشغيل الموقع وأمانه وحفظ تفضيلاتك الأساسية</td>
                <td>لا</td>
              </tr>
              <tr>
                <td>أداء وتحليلات</td>
                <td>فهم كيفية استخدام الموقع لتحسينه</td>
                <td>نعم</td>
              </tr>
              <tr>
                <td>تسويق</td>
                <td>قياس الحملات الإعلانية وعرض إعلانات مناسبة</td>
                <td>نعم</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <strong>الأدوات المستخدمة فعلياً:</strong> [اذكرها: مثل Google Analytics أو Meta Pixel إن وُجدت، أو اكتب «لا نستخدم
          حالياً ملفات تحليلات أو تسويق»].
        </p>
        <p>
          يمكنك التحكم في ملفات الارتباط أو حذفها من إعدادات متصفحك في أي وقت. وتعطيل الملفات الضرورية قد يؤثر على عمل بعض
          أجزاء الموقع.
        </p>
      </>
    ),
  },
  {
    id: "retention",
    title: "مدة الاحتفاظ بالبيانات",
    body: (
      <>
        <p>نحتفظ ببياناتك للمدة اللازمة لتحقيق الغرض الذي جُمعت من أجله، ثم نحذفها أو نجعلها مجهولة الهوية:</p>
        <div className="wj-pv-tablewrap" role="region" aria-label="جدول مدد الاحتفاظ" tabIndex={0}>
          <table className="wj-pv-table">
            <thead>
              <tr>
                <th scope="col">نوع البيانات</th>
                <th scope="col">مدة الاحتفاظ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>استفسارات الزوار والعملاء المحتملين</td>
                <td>[24] شهراً من آخر تواصل</td>
              </tr>
              <tr>
                <td>بيانات الحجز والتعاقد</td>
                <td>مدة التعاقد + المدة التي يفرضها القانون</td>
              </tr>
              <tr>
                <td>سجلات الموقع التقنية</td>
                <td>[12] شهراً</td>
              </tr>
              <tr>
                <td>ملفات الارتباط</td>
                <td>حسب نوع الملف، وبحد أقصى [13] شهراً</td>
              </tr>
            </tbody>
          </table>
        </div>
      </>
    ),
  },
  {
    id: "security",
    title: "كيف نحمي بياناتك",
    body: (
      <>
        <p>
          نطبق إجراءات تقنية وتنظيمية مناسبة لحماية بياناتك من الفقد أو الوصول غير المصرح به أو التعديل أو الإفصاح، منها
          تقييد صلاحيات الاطلاع على قدر الحاجة، وإلزام العاملين بالسرية، واختيار مزودي خدمات يلتزمون بمعايير حماية مناسبة.
        </p>
        <p>
          إذا وقع اختراق لبياناتك الشخصية يستوجب الإبلاغ، فسنُخطر مركز حماية البيانات الشخصية والأشخاص المتأثرين وفق ما
          يقرره القانون ولائحته التنفيذية.
        </p>
        <p>لا توجد وسيلة نقل أو تخزين آمنة بنسبة مطلقة، لذا ننصحك بالحفاظ على سرية أي بيانات تدخلها وبعدم مشاركتها مع أحد.</p>
      </>
    ),
  },
  {
    id: "rights",
    title: "حقوقك وكيف تمارسها",
    body: (
      <>
        <p>يمنحك القانون الحقوق التالية فيما يتعلق ببياناتك الشخصية:</p>
        <ul className="wj-pv-rights">
          {rights.map((r) => (
            <li key={r.title}>
              <span className="wj-pv-rico">
                <r.Icon aria-hidden="true" focusable="false" />
              </span>
              <div>
                <strong>{r.title}</strong>
                <p>{r.text}</p>
              </div>
            </li>
          ))}
        </ul>
        <h3>اختر طلبك وسنجهّز لك رسالة جاهزة</h3>
        <div className="wj-pv-reqs">
          {REQUESTS.map((r) => (
            <a key={r.label} href={mailto(r.subject)} className="wj-pv-req" title={r.label}>
              <FaEnvelope aria-hidden="true" focusable="false" />
              {r.label}
            </a>
          ))}
        </div>
        <p>
          سنتحقق من هويتك لحماية بياناتك، ثم ندرس طلبك ونرد عليه خلال المدة التي تحددها اللائحة التنفيذية للقانون. وقد
          تنطبق رسوم خدمة تحددها الجهة المختصة وفق القانون في بعض الطلبات.
        </p>
      </>
    ),
  },
  {
    id: "children",
    title: "بيانات الأطفال",
    body: (
      <p>
        موقعنا غير موجّه لمن هم دون الثامنة عشرة، ولا نجمع عمداً بيانات شخصية للأطفال. وإذا اكتشفنا أننا جمعنا بيانات طفل دون
        موافقة وليّ أمره حيث يتطلب القانون ذلك، فسنحذفها. إذا كنت وليّ أمر وتعتقد أن طفلك قدّم لنا بياناته، فتواصل معنا.
      </p>
    ),
  },
  {
    id: "external",
    title: "الروابط والخدمات الخارجية",
    body: (
      <>
        <p>يحتوي الموقع على روابط لخدمات تابعة لأطراف أخرى لها سياسات خصوصية مستقلة عنّا، منها:</p>
        <ul>
          <li>واتساب (شركة Meta): عند الضغط على زر واتساب تنتقل لتطبيقهم، وما تكتبه هناك يخضع لسياستهم.</li>
          <li>خرائط جوجل: لزر الانتقال عبر GPS.</li>
          <li>منصات التواصل الاجتماعي: فيسبوك ويوتيوب وإنستجرام وتيك توك.</li>
        </ul>
        <p>ننصحك بمراجعة سياسات هذه الجهات، فنحن غير مسؤولين عن ممارساتها.</p>
      </>
    ),
  },
  {
    id: "changes",
    title: "التعديلات على هذه السياسة",
    body: (
      <p>
        قد نحدّث هذه السياسة من وقت لآخر لتعكس تغييراً في خدماتنا أو في القانون. سنعرض النسخة المحدّثة على هذه الصفحة مع
        تعديل تاريخ آخر تحديث، وسنخطرك بشكل واضح إذا كان التعديل جوهرياً أو يتطلب موافقة جديدة.
      </p>
    ),
  },
  {
    id: "contact",
    title: "تواصل معنا والشكاوى",
    body: (
      <>
        <p>لأي استفسار أو طلب يتعلق بخصوصيتك، تواصل مع مسؤول حماية البيانات:</p>
        <ul>
          <li>
            <strong>البريد:</strong> <a href={`mailto:${CO.email}`}>{CO.email}</a>
          </li>
          <li>
            <strong>الهاتف:</strong>{" "}
            <a href={`tel:${CO.phone}`} dir="ltr">
              {CO.phone}
            </a>
          </li>
          <li>
            <strong>العنوان:</strong> {CO.address}
          </li>
        </ul>
        <p>
          إذا رأيت أن بياناتك لم تُعالج وفقاً للقانون ولم نستجب لطلبك على نحو مناسب، فلك الحق في تقديم شكوى إلى مركز حماية
          البيانات الشخصية في مصر.
        </p>
      </>
    ),
  },
];

/* ------------------------------------------------------------------ */
/* أدوات                                                               */
/* ------------------------------------------------------------------ */
function tiltMove(e: ReactPointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  const y = (e.clientY - r.top) / r.height;
  el.style.setProperty("--ry", `${((x - 0.5) * 9).toFixed(2)}deg`);
  el.style.setProperty("--rx", `${((0.5 - y) * 9).toFixed(2)}deg`);
  el.style.setProperty("--gx", `${(x * 100).toFixed(0)}%`);
  el.style.setProperty("--gy", `${(y * 100).toFixed(0)}%`);
}
function tiltReset(e: ReactPointerEvent<HTMLElement>) {
  ["--rx", "--ry", "--gx", "--gy"].forEach((p) => e.currentTarget.style.removeProperty(p));
}
const tilt = { onPointerMove: tiltMove, onPointerLeave: tiltReset };

const SUMMARY: { Icon: IconType; title: string; text: string }[] = [
  { Icon: FaDatabase, title: "ما الذي نجمعه؟", text: "بيانات التواصل وتفضيلاتك العقارية، وبيانات تقنية بسيطة عن زيارتك للموقع." },
  { Icon: FaBullseye, title: "لماذا نجمعه؟", text: "لنرد على استفسارك ونرشح لك المشروعات المناسبة ونحسّن خدمتنا. ولا نبيع بياناتك." },
  { Icon: FaUserShield, title: "ما حقوقك؟", text: "الاطلاع والتصحيح والحذف والاعتراض وسحب الموافقة، بطلب واحد من هذه الصفحة." },
];

/* ------------------------------------------------------------------ */
/* الصفحة                                                              */
/* ------------------------------------------------------------------ */
export default function PrivacyPolicy() {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(SECTIONS[0].id);
  const bar = useRef<HTMLDivElement>(null);

  /* شريط تقدّم القراءة */
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const p = h > 0 ? Math.min(1, window.scrollY / h) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  /* تمييز القسم الحالي في الفهرس */
  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: "-110px 0px -65% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}/privacy-policy#page`,
        url: `${SITE_URL}/privacy-policy`,
        name: `سياسة الخصوصية | ${CO.name}`,
        inLanguage: "ar",
        dateModified: "2026-12-01",
        isPartOf: { "@id": `${SITE_URL}/#website` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "الرئيسية", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "سياسة الخصوصية", item: `${SITE_URL}/privacy-policy` },
        ],
      },
    ],
  };

  const toc = (
    <ol>
      {SECTIONS.map((s, i) => (
        <li key={s.id}>
          <a href={`#${s.id}`} aria-current={active === s.id ? "true" : undefined} title={s.title}>
            <span>{i + 1}</span>
            {s.title}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <div className="wj-pv" dir="rtl">
      <style>{css}</style>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <div className="wj-pv-progress" aria-hidden="true">
        <div ref={bar} />
      </div>

      {/* ---------------- الهيرو ---------------- */}
      <section className="wj-pv-hero" aria-labelledby="wj-pv-title">
        <span className="wj-pv-line wj-pv-line-a" aria-hidden="true" />
        <div className="wj-pv-in">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <nav className="wj-pv-crumbs" aria-label="مسار التنقل">
              <Link href="/" title="الصفحة الرئيسية">الرئيسية</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">سياسة الخصوصية</span>
            </nav>
            <p className="wj-pv-eyebrow">
              <span aria-hidden="true" />
              PRIVACY POLICY
            </p>
            <h1 id="wj-pv-title" className="wj-pv-h1">
              سياسة <span className="wj-pv-gold">الخصوصية</span>
            </h1>
            <p className="wj-pv-lead">
              نوضّح لك بلغة بسيطة أي بيانات نجمعها، ولماذا، وكيف نحميها، وما الذي تملكه من حقوق عليها.
            </p>
            <div className="wj-pv-meta">
              <span>
                <FaRegClock aria-hidden="true" focusable="false" />
                آخر تحديث: {LAST_UPDATED}
              </span>
              <span>تستند إلى قانون حماية البيانات الشخصية رقم 151 لسنة 2020</span>
              <button type="button" onClick={() => window.print()} title="طباعة السياسة">
                <FaPrint aria-hidden="true" focusable="false" />
                طباعة
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ---------------- ملخص سريع ---------------- */}
      <section className="wj-pv-sum" aria-label="ملخص سريع">
        <div className="wj-pv-in">
          <ul>
            {SUMMARY.map((s) => (
              <li key={s.title} className="wj-pv-card" {...tilt}>
                <span className="wj-pv-ico">
                  <s.Icon aria-hidden="true" focusable="false" />
                </span>
                <h2>{s.title}</h2>
                <p>{s.text}</p>
              </li>
            ))}
          </ul>
          <p className="wj-pv-note">هذا ملخص للتبسيط فقط. النص الكامل أدناه هو المرجع.</p>
        </div>
      </section>

      {/* ---------------- النص الكامل ---------------- */}
      <div className="wj-pv-in wj-pv-layout">
        <aside className="wj-pv-aside" aria-label="فهرس السياسة">
          <details className="wj-pv-mtoc">
            <summary>
              فهرس السياسة
              <FaChevronDown aria-hidden="true" focusable="false" />
            </summary>
            {toc}
          </details>
          <nav className="wj-pv-dtoc" aria-label="فهرس السياسة">
            <p>المحتويات</p>
            {toc}
          </nav>
        </aside>

        <article className="wj-pv-article">
          {SECTIONS.map((s, i) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="wj-pv-sec">
              <header>
                <span className="wj-pv-num" aria-hidden="true">{i + 1}</span>
                <h2 id={`${s.id}-h`}>{s.title}</h2>
              </header>
              <div className="wj-pv-body">{s.body}</div>
            </section>
          ))}
        </article>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* الستايل                                                             */
/* ------------------------------------------------------------------ */
const css = `
.wj-pv{--gold:#d4a63c;--gold-light:#f2d48a;--silver:#e8e8ee;--muted:#b4b4bd;
  position:relative;color:#fff;background:#0b0d10;font-family:var(--font-cairo),system-ui,sans-serif}
.wj-pv-in{max-width:1280px;margin:0 auto;padding:0 clamp(16px,3vw,32px)}
.wj-pv-gold{background:linear-gradient(100deg,#b8892a,#f2d48a 45%,#d4a63c 70%,#f7e3a8);-webkit-background-clip:text;background-clip:text;color:transparent}
.wj-pv a:focus-visible,.wj-pv summary:focus-visible,.wj-pv button:focus-visible,.wj-pv-tablewrap:focus-visible{outline:2px solid var(--gold-light);outline-offset:3px}

/* شريط التقدّم */
.wj-pv-progress{position:fixed;top:0;inset-inline:0;height:3px;z-index:70;background:transparent;pointer-events:none}
.wj-pv-progress div{height:100%;transform-origin:right;transform:scaleX(0);background:linear-gradient(90deg,#b8892a,#f2d48a);box-shadow:0 0 12px rgba(242,212,138,.7)}

/* الهيرو */
.wj-pv-hero{position:relative;isolation:isolate;overflow:hidden;margin-top:-80px;padding:clamp(120px,14vw,170px) 0 clamp(36px,5vw,60px);
  background:radial-gradient(50% 60% at 82% 30%,rgba(212,166,60,.17),transparent 70%),#07080a}
.wj-pv-hero::after{content:"";position:absolute;inset:auto 0 0 0;height:100px;z-index:-1;background:linear-gradient(180deg,transparent,#0b0d10)}
.wj-pv-line{position:absolute;z-index:-1;pointer-events:none;height:1px;width:70vmax;background:linear-gradient(90deg,transparent,rgba(212,166,60,.55),transparent)}
.wj-pv-line-a{top:30%;left:-22vmax;transform:rotate(-38deg)}
.wj-pv-crumbs{display:flex;gap:10px;margin-bottom:20px;color:var(--muted);font-size:.85rem}
.wj-pv-crumbs a{color:var(--gold-light);text-decoration:none}
.wj-pv-crumbs a:hover{text-decoration:underline}
.wj-pv-eyebrow{display:flex;align-items:center;gap:12px;margin:0 0 12px;color:var(--gold-light);font-size:.8rem;font-weight:700;letter-spacing:.34em}
.wj-pv-eyebrow span{width:42px;height:1px;background:linear-gradient(270deg,transparent,var(--gold))}
.wj-pv-h1{margin:0 0 14px;font-size:clamp(2.2rem,5vw,3.8rem);font-weight:800;line-height:1.25}
.wj-pv-lead{margin:0 0 24px;max-width:60ch;color:var(--muted);font-size:clamp(1rem,1.35vw,1.15rem);line-height:1.9}
.wj-pv-meta{display:flex;flex-wrap:wrap;align-items:center;gap:10px}
.wj-pv-meta > span,.wj-pv-meta > button{display:inline-flex;align-items:center;gap:8px;padding:8px 16px;border-radius:999px;font:inherit;font-size:.85rem;font-weight:600;
  color:var(--silver);border:1px solid rgba(212,166,60,.35);background:rgba(255,255,255,.04)}
.wj-pv-meta > span svg,.wj-pv-meta > button svg{color:var(--gold-light)}
.wj-pv-meta > button{cursor:pointer;transition:color .2s,border-color .2s}
.wj-pv-meta > button:hover{color:var(--gold-light);border-color:var(--gold-light)}

/* الملخص */
.wj-pv-sum{padding:clamp(20px,3vw,36px) 0 clamp(8px,2vw,20px)}
.wj-pv-sum ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.wj-pv-card{display:flex;flex-direction:column;gap:10px;padding:22px;border-radius:22px;border:1px solid rgba(212,166,60,.38);
  background:radial-gradient(circle at var(--gx,30%) var(--gy,0%),rgba(255,255,255,.07),transparent 55%),linear-gradient(180deg,rgba(40,33,16,.62),rgba(10,9,8,.8));
  box-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 4px 0 rgba(90,67,19,.7),0 26px 44px -26px rgba(0,0,0,.95);
  transform:perspective(1100px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .25s ease-out,border-color .3s}
.wj-pv-card:hover{border-color:var(--gold-light)}
.wj-pv-card h2{margin:0;font-size:1.1rem;font-weight:800}
.wj-pv-card p{margin:0;color:var(--muted);font-size:.93rem;line-height:1.85}
.wj-pv-ico{display:grid;place-items:center;width:48px;height:48px;border-radius:14px;font-size:1.2rem;color:#1a1204;
  background:linear-gradient(145deg,#f7dc96,#d4a63c 60%,#b8892a);box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 3px 0 #7a5d1b,0 10px 16px -6px rgba(0,0,0,.8)}
.wj-pv-note{margin:14px 0 0;text-align:center;color:#8d8d96;font-size:.8rem}

/* التخطيط */
.wj-pv-layout{display:grid;grid-template-columns:270px minmax(0,1fr);gap:clamp(20px,3vw,44px);align-items:start;padding-top:clamp(24px,4vw,44px);padding-bottom:clamp(56px,8vw,100px)}
.wj-pv-aside{position:sticky;top:104px}
.wj-pv-dtoc{padding:18px;border-radius:20px;border:1px solid rgba(212,166,60,.3);background:linear-gradient(180deg,rgba(255,255,255,.05),rgba(255,255,255,.015));
  box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 3px 0 rgba(90,67,19,.6);max-height:calc(100vh - 140px);overflow-y:auto}
.wj-pv-dtoc > p{margin:0 0 10px;color:var(--gold-light);font-weight:800;font-size:.9rem}
.wj-pv-aside ol{list-style:none;margin:0;padding:0;display:grid;gap:2px}
.wj-pv-aside ol a{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:10px;color:var(--muted);font-size:.88rem;line-height:1.5;text-decoration:none;
  transition:background .2s,color .2s}
.wj-pv-aside ol a span{flex:none;display:grid;place-items:center;width:22px;height:22px;border-radius:7px;font-size:.72rem;font-weight:800;background:rgba(212,166,60,.12);color:var(--gold-light)}
.wj-pv-aside ol a:hover{color:#fff;background:rgba(255,255,255,.05)}
.wj-pv-aside ol a[aria-current="true"]{color:#1a1204;font-weight:700;background:linear-gradient(180deg,#f7dc96,#d4a63c);box-shadow:0 2px 0 #7a5d1b}
.wj-pv-aside ol a[aria-current="true"] span{background:rgba(26,18,4,.15);color:#1a1204}
.wj-pv-mtoc{display:none}

/* النص */
.wj-pv-article{display:grid;grid-template-columns:minmax(0,1fr);gap:18px}
.wj-pv-sec{scroll-margin-top:110px;padding:clamp(20px,3vw,32px);border-radius:24px;border:1px solid rgba(212,166,60,.28);
  background:linear-gradient(180deg,rgba(255,255,255,.04),rgba(255,255,255,.012));box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 3px 0 rgba(90,67,19,.5)}
.wj-pv-sec header{display:flex;align-items:center;gap:14px;margin-bottom:16px}
.wj-pv-num{flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:12px;font-weight:800;color:#1a1204;
  background:linear-gradient(145deg,#f7dc96,#d4a63c 60%,#b8892a);box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 3px 0 #7a5d1b}
.wj-pv-sec h2{margin:0;font-size:clamp(1.25rem,2.2vw,1.6rem);font-weight:800;line-height:1.4}
.wj-pv-body{color:var(--silver);font-size:1rem;line-height:2}
.wj-pv-body p{margin:0 0 14px}
.wj-pv-body p:last-child{margin-bottom:0}
.wj-pv-body h3{margin:20px 0 8px;color:var(--gold-light);font-size:1.05rem;font-weight:800}
.wj-pv-body ul{margin:0 0 14px;padding:0;list-style:none;display:grid;gap:8px}
.wj-pv-body ul:not(.wj-pv-rights) li{position:relative;padding-inline-start:22px}
.wj-pv-body ul:not(.wj-pv-rights) li::before{content:"";position:absolute;inset-inline-start:2px;top:.85em;width:8px;height:8px;border-radius:2px;background:var(--gold);transform:rotate(45deg)}
.wj-pv-body a{color:var(--gold-light);text-underline-offset:3px}
.wj-pv-body strong{color:#fff}

/* الجداول */
.wj-pv-tablewrap{margin:6px 0 16px;overflow-x:auto;border-radius:16px;border:1px solid rgba(212,166,60,.3)}
.wj-pv-table{width:100%;min-width:560px;border-collapse:collapse;font-size:.93rem}
.wj-pv-table th{padding:12px 16px;text-align:start;color:#1a1204;font-weight:800;background:linear-gradient(180deg,#f7dc96,#d4a63c)}
.wj-pv-table td{padding:12px 16px;border-top:1px solid rgba(255,255,255,.08);color:var(--silver);line-height:1.7;vertical-align:top}
.wj-pv-table tbody tr:nth-child(even) td{background:rgba(255,255,255,.025)}

/* الحقوق */
.wj-pv-rights{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px!important}
.wj-pv-rights li{display:flex;gap:14px;align-items:flex-start;padding:16px;border-radius:16px;border:1px solid rgba(212,166,60,.25);background:rgba(0,0,0,.25)}
.wj-pv-rico{flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:12px;color:#1a1204;
  background:linear-gradient(145deg,#f7dc96,#d4a63c 60%,#b8892a);box-shadow:0 3px 0 #7a5d1b}
.wj-pv-rights strong{display:block;margin-bottom:2px}
.wj-pv-rights p{margin:0!important;color:var(--muted);font-size:.9rem;line-height:1.75}
.wj-pv-reqs{display:flex;flex-wrap:wrap;gap:10px;margin:4px 0 16px}
.wj-pv-req{display:inline-flex;align-items:center;gap:10px;min-height:46px;padding:0 18px;border-radius:12px;text-decoration:none!important;
  color:#1a1204!important;font-weight:800;font-size:.92rem;border:1px solid #f2d48a;background:linear-gradient(180deg,#f7dc96,#d4a63c 60%,#b8892a);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 3px 0 #7a5d1b;transition:transform .2s,box-shadow .2s}
.wj-pv-req:hover{transform:translateY(-2px);box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 5px 0 #7a5d1b,0 14px 22px -8px rgba(212,166,60,.6)}
.wj-pv-req:active{transform:translateY(2px);box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 1px 0 #7a5d1b}

/* ---------- تجاوب ---------- */
@media (max-width:1023px){
  .wj-pv-layout{grid-template-columns:minmax(0,1fr)}
  .wj-pv-aside{position:static}
  .wj-pv-dtoc{display:none}
  .wj-pv-mtoc{display:block;border-radius:16px;border:1px solid rgba(212,166,60,.35);background:rgba(255,255,255,.04)}
  .wj-pv-mtoc summary{display:flex;align-items:center;justify-content:space-between;padding:14px 18px;cursor:pointer;list-style:none;font-weight:800;color:var(--gold-light)}
  .wj-pv-mtoc summary::-webkit-details-marker{display:none}
  .wj-pv-mtoc summary svg{transition:transform .25s}
  .wj-pv-mtoc[open] summary svg{transform:rotate(180deg)}
  .wj-pv-mtoc ol{padding:0 10px 12px}
  .wj-pv-sum ul{grid-template-columns:1fr}
}
@media (max-width:640px){
  .wj-pv-rights{grid-template-columns:1fr}
  .wj-pv-req{flex:1 1 100%;justify-content:center}
  .wj-pv-eyebrow{letter-spacing:.22em}
}
@media (hover:none){.wj-pv-card{transform:none!important}}
@media (prefers-reduced-motion:reduce){.wj-pv-card{transition:none}}

/* ---------- طباعة ---------- */
@media print{
  header.wj-hd,.wj-drawer,.wj-backdrop,.wj-pv-progress,.wj-pv-aside,.wj-pv-sum,.wj-pv-meta button,.wj-pv-reqs,.wj-pv-line{display:none!important}
  .wj-pv,.wj-pv-hero{background:#fff!important;color:#000!important;margin-top:0!important}
  .wj-pv-hero{padding:0 0 12px!important}
  .wj-pv-lead,.wj-pv-body,.wj-pv-body strong,.wj-pv-table td,.wj-pv-rights p,.wj-pv-crumbs{color:#000!important}
  .wj-pv-gold{color:#000!important;-webkit-text-fill-color:#000!important;background:none!important}
  .wj-pv-layout{display:block}
  .wj-pv-sec{break-inside:avoid;background:none!important;box-shadow:none!important;border:1px solid #bbb!important}
  .wj-pv-sec h2{color:#000!important}
  .wj-pv-num,.wj-pv-rico{background:#ddd!important;color:#000!important;box-shadow:none!important}
  .wj-pv-table th{background:#ddd!important;color:#000!important}
}
`;