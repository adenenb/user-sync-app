-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "slack_id" TEXT NOT NULL,
    "team_id" TEXT,
    "name" TEXT,
    "color" TEXT,
    "real_name" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "is_email_confirmed" BOOLEAN,
    "image" TEXT,
    "tz" TEXT,
    "tz_label" TEXT,
    "tz_offset" INTEGER,
    "is_admin" BOOLEAN,
    "is_owner" BOOLEAN,
    "is_primary_owner" BOOLEAN,
    "is_restricted" BOOLEAN,
    "is_ultra_restricted" BOOLEAN,
    "is_bot" BOOLEAN,
    "is_stranger" BOOLEAN,
    "is_invited_user" BOOLEAN,
    "locale" TEXT,
    "presence" TEXT,
    "two_factor_type" TEXT,
    "has_files" BOOLEAN,
    "enterpriseUserId" TEXT,
    "is_workflow_bot" BOOLEAN,
    "updated" TIMESTAMP(3),
    "has_2fa" BOOLEAN,
    "profileId" INTEGER,
    "who_can_share_contact_card" TEXT,
    "is_app_user" BOOLEAN,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EnterpriseUser" (
    "id" TEXT NOT NULL,
    "enterprise_id" TEXT NOT NULL,
    "enterprise_name" TEXT NOT NULL,
    "is_admin" BOOLEAN NOT NULL,
    "is_owner" BOOLEAN NOT NULL,
    "teams" TEXT[],

    CONSTRAINT "EnterpriseUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Profile" (
    "id" SERIAL NOT NULL,
    "avatar_hash" TEXT,
    "api_app_id" TEXT,
    "bot_id" TEXT,
    "guest_expiration_ts" INTEGER,
    "guest_invited_by" TEXT,
    "huddle_state" TEXT,
    "huddle_state_expiration_ts" INTEGER,
    "start_date" TEXT,
    "pronouns" TEXT,
    "is_custom_image" BOOLEAN,
    "image_24" TEXT,
    "image_32" TEXT,
    "image_48" TEXT,
    "image_72" TEXT,
    "image_192" TEXT,
    "image_512" TEXT,
    "image_1024" TEXT,
    "image_original" TEXT,
    "first_name" TEXT,
    "last_name" TEXT,
    "title" TEXT,
    "phone" TEXT,
    "skype" TEXT,
    "real_name" TEXT,
    "real_name_normalized" TEXT,
    "display_name" TEXT,
    "display_name_normalized" TEXT,
    "email" TEXT,
    "team" TEXT,
    "status_text" TEXT,
    "status_text_canonical" TEXT,
    "status_emoji" TEXT,
    "status_expiration" INTEGER,
    "always_active" BOOLEAN,
    "fields" JSONB,

    CONSTRAINT "Profile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProfileStatusEmojiDisplayInfo" (
    "id" SERIAL NOT NULL,
    "profileId" INTEGER,
    "statusEmojiDisplayInfoId" INTEGER,

    CONSTRAINT "ProfileStatusEmojiDisplayInfo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StatusEmojiDisplayInfo" (
    "id" SERIAL NOT NULL,
    "display_alias" TEXT,
    "display_url" TEXT,
    "emoji_name" TEXT,
    "unicode" TEXT,

    CONSTRAINT "StatusEmojiDisplayInfo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_slack_id_key" ON "User"("slack_id");

-- CreateIndex
CREATE UNIQUE INDEX "status_emoji_display_info_unique" ON "StatusEmojiDisplayInfo"("display_url", "emoji_name");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_enterpriseUserId_fkey" FOREIGN KEY ("enterpriseUserId") REFERENCES "EnterpriseUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProfileStatusEmojiDisplayInfo" ADD CONSTRAINT "ProfileStatusEmojiDisplayInfo_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProfileStatusEmojiDisplayInfo" ADD CONSTRAINT "ProfileStatusEmojiDisplayInfo_statusEmojiDisplayInfoId_fkey" FOREIGN KEY ("statusEmojiDisplayInfoId") REFERENCES "StatusEmojiDisplayInfo"("id") ON DELETE SET NULL ON UPDATE CASCADE;
