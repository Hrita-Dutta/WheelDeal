import React from "react";
import PasswordSettingsForm from "../../components/common/PasswordSettingsForm";

const AdminSettings = () => {
  return (
    <PasswordSettingsForm
      title="Admin Settings"
      description="Change your account password"
      endpoint="/admin/change-password"
    />
  );
};

export default AdminSettings;
