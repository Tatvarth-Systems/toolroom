/** A made-up scam email, with addresses that are reserved for examples. */
export const SAMPLE = `Delivered-To: asha@mail.example
Received: by 2002:a05:7022:e0b with SMTP id a11csp123; Tue, 22 Dec 2026 04:45:42 -0800 (PST)
Authentication-Results: mx.mail.example;
       dkim=pass header.i=@bulk-sender.example header.s=s1;
       spf=pass (mx.mail.example: domain of bounce@bulk-sender.example designates 203.0.113.24 as permitted sender) smtp.mailfrom=bounce@bulk-sender.example;
       dmarc=fail (p=NONE sp=NONE dis=NONE) header.from=kyc-desk.example
Return-Path: <bounce@bulk-sender.example>
Received: from out7.bulk-sender.example (out7.bulk-sender.example. [203.0.113.24])
        by mx.mail.example with ESMTPS id x12si4;
        Tue, 22 Dec 2026 04:45:41 -0800 (PST)
Received: from laptop (unknown [198.51.100.9])
        by out7.bulk-sender.example with ESMTPA id 77A1;
        Tue, 22 Dec 2026 18:13:20 +0530 (IST)
From: "SBI Customer Care" <alerts@kyc-desk.example>
Reply-To: helpdesk@fast-answer.example
To: asha@mail.example
Subject: =?UTF-8?B?WW91ciBhY2NvdW50IHdpbGwgYmUgYmxvY2tlZCB0b2RheQ==?=
Date: Tue, 22 Dec 2026 18:13:18 +0530
Message-ID: <20261222124318.77A1@out7.bulk-sender.example>
MIME-Version: 1.0`;
