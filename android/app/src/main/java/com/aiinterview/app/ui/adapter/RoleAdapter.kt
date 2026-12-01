package com.aiinterview.app.ui.adapter

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.core.content.ContextCompat
import androidx.recyclerview.widget.RecyclerView
import com.aiinterview.app.R
import com.aiinterview.app.data.model.JobRoleDto
import com.aiinterview.app.databinding.ItemRoleCardBinding

class RoleAdapter(
    private val onRoleSelected: (JobRoleDto) -> Unit
) : RecyclerView.Adapter<RoleAdapter.RoleViewHolder>() {

    private var roles: List<JobRoleDto> = emptyList()
    private var selectedSlug: String = ""

    fun submitList(newRoles: List<JobRoleDto>, selectedRoleSlug: String) {
        roles = newRoles
        selectedSlug = selectedRoleSlug
        notifyDataSetChanged()
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): RoleViewHolder {
        val binding = ItemRoleCardBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return RoleViewHolder(binding)
    }

    override fun onBindViewHolder(holder: RoleViewHolder, position: Int) {
        holder.bind(roles[position])
    }

    override fun getItemCount(): Int = roles.size

    inner class RoleViewHolder(private val binding: ItemRoleCardBinding) :
        RecyclerView.ViewHolder(binding.root) {

        fun bind(role: JobRoleDto) {
            val isSelected = role.slug == selectedSlug
            val ctx = binding.root.context

            binding.tvRoleTitle.text = role.title
            binding.tvRoleCategory.text = role.category
            binding.tvRoleDesc.text = role.description
            binding.tvRoleSkills.text = role.skills.take(5).joinToString(" • ")

            binding.cardRole.strokeColor = ContextCompat.getColor(
                ctx,
                if (isSelected) R.color.primary else R.color.divider
            )
            binding.cardRole.setCardBackgroundColor(
                ContextCompat.getColor(
                    ctx,
                    if (isSelected) R.color.primary_container else R.color.surface
                )
            )

            binding.root.setOnClickListener {
                selectedSlug = role.slug
                notifyDataSetChanged()
                onRoleSelected(role)
            }
        }
    }
}
